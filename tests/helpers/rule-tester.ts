import tsParser from '@typescript-eslint/parser';
import type { RuleTester as RuleTesterType } from 'eslint';
import { describe, it } from 'vitest';
import { ESLINT_MAJOR, eslint, tsParserPath } from './eslint';

const { RuleTester } = eslint;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const jsx = { ecmaFeatures: { jsx: true } };

// ESLint 8's RuleTester takes eslintrc options: parserOptions at the top level and
// the parser as a module path. 9 and 10 take flat-config languageOptions.
function tester(flat: object, eslintrc: object): RuleTesterType {
  return new RuleTester((ESLINT_MAJOR === 8 ? eslintrc : flat) as never);
}

/** A RuleTester for JSX in plain JavaScript (espree). */
export const jsxTester = tester(
  { languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: jsx } },
  { parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ...jsx } },
);

/** A RuleTester for TSX (typescript-eslint's parser). */
export const tsxTester = tester(
  { languageOptions: { parser: tsParser, parserOptions: jsx } },
  { parser: tsParserPath, parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ...jsx } },
);
