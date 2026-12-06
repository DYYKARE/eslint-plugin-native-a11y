import { plugin } from './plugin';

// CommonJS `module.exports = plugin`, so ESLint 8 (eslintrc), ESLint 9/10 and Oxlint
// all load the same object, and `import plugin from 'eslint-plugin-native-a11y'` works.
export = plugin;
