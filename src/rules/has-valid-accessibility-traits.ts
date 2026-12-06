import { createValidPropRule } from '../util/valid-prop-rule';

export default createValidPropRule({
  name: 'has-valid-accessibility-traits',
  description:
    'Enforce that `accessibilityTraits` has a valid value. The prop was removed from React Native; prefer `accessibilityRole` or `role`.',
  deprecated: true,
  props: [
    {
      prop: 'accessibilityTraits',
      values: [
        'none',
        'button',
        'link',
        'header',
        'search',
        'image',
        'selected',
        'plays',
        'key',
        'text',
        'summary',
        'disabled',
        'frequentUpdates',
        'startsMedia',
        'adjustable',
        'allowsDirectInteraction',
        'pageTurn',
      ],
      message: 'accessibilityTraits must be one of defined values',
    },
  ],
});
