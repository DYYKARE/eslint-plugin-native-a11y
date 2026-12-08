// Picks the ESLint the unit tests run on. `npm test` uses ESLint 10; CI also runs
// the suite with ESLINT_MAJOR=9 (eslint-v9, flat config) and ESLINT_MAJOR=8
// (eslint-v8 with eslintrc, the way 8.57 users configure it).

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export type EslintMajor = 8 | 9 | 10;

function major(): EslintMajor {
  const value = process.env['ESLINT_MAJOR'] ?? '10';
  if (value === '8' || value === '9' || value === '10') return Number(value) as EslintMajor;
  throw new Error(`ESLINT_MAJOR must be 8, 9 or 10, got "${value}"`);
}

export const ESLINT_MAJOR: EslintMajor = major();

const moduleName = { 8: 'eslint-v8', 9: 'eslint-v9', 10: 'eslint' }[ESLINT_MAJOR];

/** The chosen ESLint. 8 and 9 have the same runtime shape for what the tests use. */
export const eslint: typeof import('eslint') = require(moduleName);

if (!eslint.Linter.version.startsWith(`${ESLINT_MAJOR}.`)) {
  throw new Error(`expected ESLint ${ESLINT_MAJOR}, loaded ${eslint.Linter.version} from ${moduleName}`);
}

/** Path to typescript-eslint's parser, for eslintrc configs that take a module path. */
export const tsParserPath: string = require.resolve('@typescript-eslint/parser');
