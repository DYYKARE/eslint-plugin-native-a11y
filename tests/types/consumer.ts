// Type test (checked by `npm run typecheck`, never run): the plugin must fit ESLint's
// own config types, including registering it under the old namespace.
import { defineConfig } from 'eslint/config';
import nativeA11y from '../../src/index';

export default defineConfig([
  nativeA11y.configs.recommended,
  {
    files: ['**/*.{jsx,tsx}'],
    plugins: { 'react-native-a11y': nativeA11y },
    rules: {
      'react-native-a11y/has-valid-accessibility-role': 'error',
      'native-a11y/has-accessible-name': ['error', { touchables: ['MyButton'] }],
    },
  },
]);
