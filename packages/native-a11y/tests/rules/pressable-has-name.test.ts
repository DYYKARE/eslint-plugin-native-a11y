import rule from '../../src/rules/pressable-has-name';
import { component, h, image, pressable, testRule, text } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'text inside', tree: pressable({ accessibilityRole: 'button' }, text('Save')) },
    { name: 'text inside a custom component', tree: pressable({}, component('ButtonLabel', text('Save'))) },
    { name: 'accessibilityLabel', tree: pressable({ accessibilityLabel: 'Close' }, h('Svg')) },
    { name: 'aria-label', tree: pressable({ 'aria-label': 'Close' }, h('Svg')) },
    { name: 'a labelled image inside', tree: pressable({}, image({ alt: 'Your profile' })) },
    {
      name: 'aria-labelledby resolved by nativeID',
      tree: h('View', {}, text('Delete account', { nativeID: 'delete-label' }), pressable({ 'aria-labelledby': 'delete-label' }, h('Svg'))),
    },
    { name: 'accessible={false}', tree: pressable({ accessible: false }) },
    { name: 'hidden from screen readers', tree: h('View', { 'aria-hidden': true }, pressable({}, h('Svg'))) },
    { name: 'role none', tree: pressable({ role: 'none' }) },
    { name: 'a plain View', tree: h('View', {}, h('Svg')) },
  ],
  invalid: [
    { name: 'icon only', tree: pressable({}, component('CloseIcon', h('Svg'))), messages: ['has no accessible name'] },
    { name: 'empty label', tree: pressable({ accessibilityLabel: '  ' }, h('Svg')), messages: ['has no accessible name'] },
    { name: 'text hidden inside', tree: pressable({}, text('Save', { 'aria-hidden': true })), messages: ['has no accessible name'] },
    { name: 'an image without alt', tree: pressable({}, image()), messages: ['has no accessible name'] },
    {
      name: 'role button on a View with no name',
      tree: h('View', { accessibilityRole: 'button' }, h('Svg')),
      messages: ['screen readers say only "button"'],
    },
  ],
});
