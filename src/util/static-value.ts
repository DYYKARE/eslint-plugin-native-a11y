import type * as JSX from 'estree-jsx';

/**
 * What a rule can know about a value without running the code. Rules only report
 * values that are `known`, so an identifier, a call or a condition never gives a
 * false positive.
 */
export type StaticValue =
  | { readonly known: true; readonly value: unknown }
  | { readonly known: false };

export const UNKNOWN: StaticValue = { known: false };

function known(value: unknown): StaticValue {
  return { known: true, value };
}

/** The expression inside a JSX attribute, or `undefined` for `<View accessible />`. */
export function attributeExpression(
  attribute: JSX.JSXAttribute,
): JSX.Node | undefined {
  const { value } = attribute;
  if (value === null || value === undefined) return undefined;
  if (value.type === 'JSXExpressionContainer') return value.expression;
  return value;
}

/** The value of a JSX attribute. `<View accessible />` is `true`, as in JSX. */
export function attributeValue(attribute: JSX.JSXAttribute): StaticValue {
  const expression = attributeExpression(attribute);
  return expression === undefined ? known(true) : staticValue(expression);
}

export const TS_WRAPPERS: ReadonlySet<string> = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion',
  'ParenthesizedExpression',
]);

/** Unwraps `x as const`, `x satisfies T`, `x!` and parentheses. */
export function unwrap(node: JSX.Node): JSX.Node {
  const type: string = node.type;
  if (!TS_WRAPPERS.has(type)) return node;
  const inner: unknown = Reflect.get(node, 'expression');
  return isNode(inner) ? unwrap(inner) : node;
}

function isNode(value: unknown): value is JSX.Node {
  return typeof value === 'object' && value !== null && typeof Reflect.get(value, 'type') === 'string';
}

export function staticValue(input: JSX.Node): StaticValue {
  const node = unwrap(input);
  switch (node.type) {
    case 'Literal':
      return known(node.value);
    case 'TemplateLiteral':
      if (node.expressions.length > 0) return UNKNOWN;
      return known(node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join(''));
    case 'Identifier':
      return node.name === 'undefined' ? known(undefined) : UNKNOWN;
    case 'UnaryExpression': {
      const argument = staticValue(node.argument);
      if (!argument.known) return UNKNOWN;
      if (node.operator === '-' && typeof argument.value === 'number') return known(-argument.value);
      if (node.operator === '+' && typeof argument.value === 'number') return known(argument.value);
      if (node.operator === '!') return known(!argument.value);
      if (node.operator === 'void') return known(undefined);
      return UNKNOWN;
    }
    case 'ArrayExpression': {
      const values: unknown[] = [];
      for (const element of node.elements) {
        if (element === null || element.type === 'SpreadElement') return UNKNOWN;
        const value = staticValue(element);
        if (!value.known) return UNKNOWN;
        values.push(value.value);
      }
      return known(values);
    }
    case 'ObjectExpression': {
      const { entries, isComplete } = objectEntries(node);
      if (!isComplete) return UNKNOWN;
      const result: Record<string, unknown> = {};
      for (const entry of entries) {
        if (!entry.value.known) return UNKNOWN;
        result[entry.key] = entry.value.value;
      }
      return known(result);
    }
    default:
      return UNKNOWN;
  }
}

export interface ObjectEntry {
  readonly key: string;
  readonly value: StaticValue;
  readonly valueNode: JSX.Node;
}

export interface ObjectEntries {
  readonly entries: readonly ObjectEntry[];
  /** False when the object has a spread or a computed key, so keys may be missing. */
  readonly isComplete: boolean;
}

/** The statically known keys of an object literal, even when some values are dynamic. */
export function objectEntries(node: JSX.ObjectExpression): ObjectEntries {
  const entries: ObjectEntry[] = [];
  let isComplete = true;
  for (const property of node.properties) {
    if (property.type === 'SpreadElement' || property.computed) {
      isComplete = false;
      continue;
    }
    let key: string;
    if (property.key.type === 'Identifier') key = property.key.name;
    else if (property.key.type === 'Literal') key = String(property.key.value);
    else {
      isComplete = false;
      continue;
    }
    entries.push({ key, value: staticValue(property.value), valueNode: property.value });
  }
  return { entries, isComplete };
}

/** Dynamic values the old plugin always skipped: identifiers, calls, conditions, members. */
export function isDynamicReference(node: JSX.Node | undefined): boolean {
  if (node === undefined) return false;
  const inner = unwrap(node);
  return (
    inner.type === 'Identifier' ||
    inner.type === 'CallExpression' ||
    inner.type === 'ConditionalExpression' ||
    inner.type === 'MemberExpression'
  );
}

export function isFunctionNode(node: JSX.Node | undefined): boolean {
  if (node === undefined) return false;
  const inner = unwrap(node);
  return inner.type === 'ArrowFunctionExpression' || inner.type === 'FunctionExpression';
}

/**
 * `true` / `false` for a boolean prop, reading the strings "true" and "false" the way
 * jsx-ast-utils (and so the old plugin) did. `undefined` when it can't be known.
 */
export function looseBoolean(attribute: JSX.JSXAttribute | undefined): boolean | undefined {
  if (attribute === undefined) return undefined;
  const value = attributeValue(attribute);
  if (!value.known) return undefined;
  if (value.value === 'true') return true;
  if (value.value === 'false') return false;
  return typeof value.value === 'boolean' ? value.value : undefined;
}
