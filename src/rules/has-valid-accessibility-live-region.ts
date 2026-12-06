import { createValidPropRule } from '../util/valid-prop-rule';

export default createValidPropRule({
  name: 'has-valid-accessibility-live-region',
  description: 'Enforce that `accessibilityLiveRegion` (Android) has a valid value.',
  props: [
    {
      prop: 'accessibilityLiveRegion',
      values: ['none', 'polite', 'assertive'],
      message: 'accessibilityLiveRegion must be one of defined values',
    },
  ],
});
