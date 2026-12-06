import { createValidPropRule } from '../util/valid-prop-rule';

export default createValidPropRule({
  name: 'has-valid-important-for-accessibility',
  description: 'Enforce that `importantForAccessibility` (Android) has a valid value.',
  props: [
    {
      prop: 'importantForAccessibility',
      values: ['auto', 'yes', 'no', 'no-hide-descendants'],
      message: 'importantForAccessibility must be one of defined values',
    },
  ],
});
