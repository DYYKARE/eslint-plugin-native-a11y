import rule from '../../src/rules/pressable-has-role';
import { h, pressable, testRule, text } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'accessibilityRole', tree: pressable({ accessibilityRole: 'button' }, text('Save')) },
    { name: 'role', tree: pressable({ role: 'link' }, text('Terms')) },
    { name: 'not pressable', tree: h('View', {}, text('Hello')) },
    { name: 'accessible={false}', tree: pressable({ accessible: false }, text('Row')) },
  ],
  invalid: [
    { name: 'Pressable without a role', tree: pressable({}, text('Save')), messages: ['has no role'] },
    {
      name: 'pressable Text without a role',
      tree: h('Text', { accessible: true, onClick: () => undefined }, 'Terms'),
      messages: ['has no role'],
    },
  ],
});
