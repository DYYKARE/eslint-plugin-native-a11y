import rule from '../../src/rules/heading-has-name';
import { h, testRule, text } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'header with text', tree: text('Settings', { accessibilityRole: 'header' }) },
    { name: 'heading with a label', tree: h('View', { role: 'heading', accessibilityLabel: 'Orders' }) },
  ],
  invalid: [
    { name: 'empty header', tree: h('Text', { accessibilityRole: 'header' }), messages: ['heading with no text'] },
    { name: 'whitespace heading', tree: h('Text', { role: 'heading' }, '   '), messages: ['heading with no text'] },
  ],
});
