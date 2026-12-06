// Extracts the RuleTester cases from eslint-plugin-react-native-a11y's test suite
// into tests/compat/incumbent-corpus.json, so this plugin can prove it is a drop-in
// replacement: every old case must give the same result here (see
// tests/compat/incumbent-corpus.test.ts for the few intentional differences).
//
// Usage: node scripts/extract-incumbent-corpus.mjs <path to a clone of
//        FormidableLabs/eslint-plugin-react-native-a11y>
//
// The old test files are treated as data: they are parsed with espree and the
// arguments of each `ruleTester.run(...)` call are evaluated statically. Only
// literals, template strings, arrays, objects, spreads, `const` lookups, calls of
// one-line arrow helpers (`(key) => ({ message: `...${key}` })`) and
// `.map(parserOptionsMapper)` are understood. Nothing from the old repo is executed.

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import * as espree from 'espree';

const clone = process.argv[2];
if (!clone) {
  console.error('Usage: node scripts/extract-incumbent-corpus.mjs <incumbent clone>');
  process.exit(1);
}

const testsDir = join(resolve(clone), '__tests__', 'src', 'rules');
const outFile = new URL('../tests/compat/incumbent-corpus.json', import.meta.url);
const commit = execFileSync('git', ['-C', resolve(clone), 'rev-parse', 'HEAD'], {
  encoding: 'utf8',
}).trim();

class Unsupported extends Error {}

/** A closure for a one-expression arrow function found in the test file. */
class ArrowHelper {
  constructor(node, scope) {
    this.node = node;
    this.scope = scope;
  }
  call(args) {
    const local = new Map(this.scope);
    this.node.params.forEach((param, i) => {
      if (param.type !== 'Identifier') throw new Unsupported('arrow param pattern');
      local.set(param.name, { value: args[i] });
    });
    if (this.node.body.type === 'BlockStatement') throw new Unsupported('arrow block body');
    return evaluate(this.node.body, local);
  }
}

const MAPPER = Symbol('parserOptionsMapper');

function lookup(name, scope) {
  const binding = scope.get(name);
  if (!binding) throw new Unsupported(`unknown identifier ${name}`);
  if ('value' in binding) return binding.value;
  if (binding.evaluating) throw new Unsupported(`cycle at ${name}`);
  binding.evaluating = true;
  binding.value = evaluate(binding.init, scope);
  return binding.value;
}

function evaluate(node, scope) {
  switch (node.type) {
    case 'Literal':
      return node.value;
    case 'TemplateLiteral':
      return node.quasis
        .map((q, i) =>
          i < node.expressions.length
            ? q.value.cooked + String(evaluate(node.expressions[i], scope))
            : q.value.cooked,
        )
        .join('');
    case 'Identifier':
      if (node.name === 'undefined') return undefined;
      if (node.name === 'parserOptionsMapper') return MAPPER;
      return lookup(node.name, scope);
    case 'ArrayExpression': {
      const out = [];
      for (const el of node.elements) {
        if (el === null) throw new Unsupported('array hole');
        if (el.type === 'SpreadElement') out.push(...evaluate(el.argument, scope));
        else out.push(evaluate(el, scope));
      }
      return out;
    }
    case 'ObjectExpression': {
      const out = {};
      for (const prop of node.properties) {
        if (prop.type === 'SpreadElement') {
          Object.assign(out, evaluate(prop.argument, scope));
          continue;
        }
        if (prop.computed || prop.kind !== 'init') throw new Unsupported('object property');
        const key = prop.key.type === 'Identifier' ? prop.key.name : String(prop.key.value);
        out[key] = evaluate(prop.value, scope);
      }
      return out;
    }
    case 'ArrowFunctionExpression':
      return new ArrowHelper(node, scope);
    case 'UnaryExpression':
      if (node.operator === '-') return -evaluate(node.argument, scope);
      throw new Unsupported(`unary ${node.operator}`);
    case 'CallExpression': {
      const { callee } = node;
      const args = node.arguments.map((a) => evaluate(a, scope));
      if (
        callee.type === 'MemberExpression' &&
        !callee.computed &&
        callee.property.name === 'map' &&
        args[0] === MAPPER
      ) {
        return evaluate(callee.object, scope).map(mapParserOptions);
      }
      const fn = evaluate(callee, scope);
      if (fn instanceof ArrowHelper) return fn.call(args);
      throw new Unsupported('call');
    }
    default:
      throw new Unsupported(node.type);
  }
}

// The old repo's __tests__/__util__/parserOptionsMapper.js, reduced to the fields kept.
function mapParserOptions({ code, errors, options = [], output = null }) {
  return { code, errors, options, output };
}

function clean(testCase) {
  const tc = typeof testCase === 'string' ? { code: testCase } : testCase;
  const out = { code: tc.code };
  if (tc.options && tc.options.length > 0) out.options = tc.options;
  if (tc.errors) out.errors = tc.errors.map((e) => ({ message: e.message, type: e.type }));
  if (typeof tc.output === 'string') out.output = tc.output;
  return out;
}

const corpus = {};
for (const file of readdirSync(testsDir).filter((f) => f.endsWith('-test.js')).sort()) {
  const source = readFileSync(join(testsDir, file), 'utf8');
  const ast = espree.parse(source, { ecmaVersion: 'latest', sourceType: 'module' });
  const scope = new Map();
  for (const stmt of ast.body) {
    if (stmt.type === 'VariableDeclaration') {
      for (const decl of stmt.declarations) {
        if (decl.id.type === 'Identifier' && decl.init) {
          scope.set(decl.id.name, { init: decl.init });
        }
      }
    }
  }
  for (const stmt of ast.body) {
    const expr = stmt.type === 'ExpressionStatement' ? stmt.expression : null;
    const isRun =
      expr?.type === 'CallExpression' &&
      expr.callee.type === 'MemberExpression' &&
      expr.callee.property.name === 'run';
    if (!isRun) continue;
    const name = evaluate(expr.arguments[0], scope);
    const tests = evaluate(expr.arguments[2], scope);
    corpus[name] = { valid: tests.valid.map(clean), invalid: tests.invalid.map(clean) };
  }
}

const result = {
  source: `https://github.com/FormidableLabs/eslint-plugin-react-native-a11y/tree/${commit}/__tests__`,
  license:
    'MIT. Copyright (c) 2018 Formidable Labs, Inc. Copyright (c) 2016 Ethan Cohen. See LICENSE.',
  rules: corpus,
};
writeFileSync(outFile, `${JSON.stringify(result, null, 2)}\n`);
for (const [name, t] of Object.entries(corpus)) {
  console.log(`${name}: ${t.valid.length} valid, ${t.invalid.length} invalid`);
}
