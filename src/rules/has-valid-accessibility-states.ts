import { createValidPropRule } from '../util/valid-prop-rule';

export default createValidPropRule({
  name: 'has-valid-accessibility-states',
  description:
    'Enforce that `accessibilityStates` has a valid value. The prop was removed from React Native; prefer `accessibilityState` or the `aria-*` props.',
  deprecated: true,
  props: [
    {
      prop: 'accessibilityStates',
      values: ['selected', 'disabled', ''],
      message: 'accessibilityStates must be one, both or neither of the defined values',
    },
  ],
});
