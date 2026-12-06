import type { ESLint, Linter } from 'eslint';
import { legacyConfig, prefixRules, RULE_SETS } from './configs';
import { NAMESPACE, PACKAGE_NAME, PACKAGE_VERSION } from './meta';
import { rules } from './rules';

type RuleSetName = keyof typeof RULE_SETS;

export interface NativeA11yPlugin {
  meta: { name: string; version: string; namespace: string };
  rules: typeof rules;
  configs: {
    /** eslintrc configs with the same names and rules as eslint-plugin-react-native-a11y. */
    basic: Linter.LegacyConfig;
    ios: Linter.LegacyConfig;
    android: Linter.LegacyConfig;
    all: Linter.LegacyConfig;
    'recommended-legacy': Linter.LegacyConfig;
    'strict-legacy': Linter.LegacyConfig;
    /** Flat configs (ESLint 9 and 10). */
    recommended: Linter.Config;
    strict: Linter.Config;
    'flat/basic': Linter.Config;
    'flat/ios': Linter.Config;
    'flat/android': Linter.Config;
    'flat/all': Linter.Config;
  };
}

export const plugin: NativeA11yPlugin = {
  meta: { name: PACKAGE_NAME, version: PACKAGE_VERSION, namespace: NAMESPACE },
  rules,
  configs: {
    basic: legacyConfig(RULE_SETS.basic),
    ios: legacyConfig(RULE_SETS.ios),
    android: legacyConfig(RULE_SETS.android),
    all: legacyConfig(RULE_SETS.all),
    'recommended-legacy': legacyConfig(RULE_SETS.recommended),
    'strict-legacy': legacyConfig(RULE_SETS.strict),
    // Filled in below: flat configs refer to the plugin object itself.
    recommended: {},
    strict: {},
    'flat/basic': {},
    'flat/ios': {},
    'flat/android': {},
    'flat/all': {},
  },
};

function flatConfig(name: string, set: RuleSetName): Linter.Config {
  return {
    name: `${NAMESPACE}/${name}`,
    plugins: { [NAMESPACE]: plugin satisfies ESLint.Plugin },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: prefixRules(RULE_SETS[set]),
  };
}

plugin.configs.recommended = flatConfig('recommended', 'recommended');
plugin.configs.strict = flatConfig('strict', 'strict');
plugin.configs['flat/basic'] = flatConfig('flat/basic', 'basic');
plugin.configs['flat/ios'] = flatConfig('flat/ios', 'ios');
plugin.configs['flat/android'] = flatConfig('flat/android', 'android');
plugin.configs['flat/all'] = flatConfig('flat/all', 'all');

