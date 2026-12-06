import { createValidPropRule } from '../util/valid-prop-rule';

export default createValidPropRule({
  name: 'has-valid-accessibility-component-type',
  description:
    'Enforce that `accessibilityComponentType` has a valid value. The prop was removed from React Native; prefer `accessibilityRole` or `role`.',
  deprecated: true,
  props: [
    {
      prop: 'accessibilityComponentType',
      values: ['none', 'button', 'radiobutton_checked', 'radiobutton_unchecked'],
      message: 'accessibilityComponentType must be one of defined values',
    },
  ],
});
