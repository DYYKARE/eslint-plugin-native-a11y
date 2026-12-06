import rule from '../../src/rules/no-nested-interactive';
import { h, pressable, testRule, text } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'siblings', tree: h('View', {}, pressable({}, text('Edit')), pressable({}, text('Delete'))) },
    { name: 'an accessible group of text', tree: h('View', { accessible: true }, text('Order #12'), text('Shipped')) },
    {
      name: 'an inline link inside text',
      tree: h('Text', { accessible: true }, 'Read the ', h('Text', { accessible: true, onClick: () => undefined, role: 'link' }, 'terms')),
    },
    {
      name: 'the group offers the inner control as an accessibility action',
      tree: pressable(
        { accessibilityRole: 'button', accessibilityActions: [{ name: 'favorite', label: 'Save to favourites' }], onAccessibilityAction: () => undefined },
        text('Boer goat, ₹9,000'),
        pressable({ accessibilityRole: 'button', accessibilityLabel: 'Save to favourites' }),
      ),
    },
  ],
  invalid: [
    {
      name: 'a button inside an accessible card',
      tree: h('View', { accessible: true, testID: 'order-card' }, text('Order #12'), pressable({ testID: 'cancel' }, text('Cancel'))),
      messages: ['<View testID="order-card"> is one item for screen readers, so <Pressable testID="cancel">'],
    },
    {
      name: 'a favourite button inside a pressable card',
      tree: pressable({ accessibilityRole: 'button', accessibilityLabel: 'Boer goat, ₹9,000', testID: 'card' }, pressable({ accessibilityRole: 'button', accessibilityLabel: 'Save to favourites', testID: 'favorite' })),
      messages: ['<Pressable testID="card"> is one item for screen readers, so <Pressable testID="favorite">'],
    },
    {
      name: 'a pressable inside a pressable',
      tree: pressable({}, text('Listing'), pressable({}, text('Favourite'))),
      messages: ["can't be reached on its own"],
    },
  ],
});
