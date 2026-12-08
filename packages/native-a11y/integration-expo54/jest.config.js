// Runs the same tests as ../integration, but against this folder's React Native 0.81
// and React 19.1. Every import, including those in ../integration/tests, resolves
// from this folder's node_modules, so ../integration's own install can't leak in.
const path = require('node:path');

module.exports = {
  preset: 'react-native',
  rootDir: __dirname,
  roots: ['<rootDir>/../integration/tests'],
  testMatch: ['**/*.test.js'],
  moduleDirectories: [path.join(__dirname, 'node_modules'), 'node_modules'],
  setupFilesAfterEnv: ['native-a11y/extend-expect', '<rootDir>/check-versions.js'],
  transform: { '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { configFile: path.join(__dirname, 'babel.config.js') }] },
};
