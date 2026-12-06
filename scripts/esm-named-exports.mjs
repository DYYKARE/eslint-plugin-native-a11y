// After `tsc`, dist/index.js ends with `module.exports = plugin;`. Node's ESM loader finds
// a CommonJS module's named exports with cjs-module-lexer, which can't see through a
// variable, so `import { configs } from 'eslint-plugin-native-a11y'` would fail even
// though the types allow it. This appends a never-run line the lexer can read.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const entry = new URL('../dist/index.js', import.meta.url);
const require = createRequire(import.meta.url);
const names = Object.keys(require(entry.pathname));
if (!names.every((name) => /^[A-Za-z_$][\w$]*$/.test(name))) {
  throw new Error(`Export names must be identifiers: ${names.join(', ')}`);
}
const marker = `\n// Named exports for Node's ESM loader (cjs-module-lexer). Never runs.\n0 && (module.exports = { ${names.join(', ')} });\n`;
const source = readFileSync(entry, 'utf8');
if (!source.includes('0 && (module.exports')) writeFileSync(entry, source + marker);
console.log(`dist/index.js: named exports ${names.join(', ')}`);
