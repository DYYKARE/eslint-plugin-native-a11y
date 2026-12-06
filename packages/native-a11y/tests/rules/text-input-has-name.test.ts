import rule from '../../src/rules/text-input-has-name';
import { h, testRule, text, textInput } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'accessibilityLabel', tree: textInput({ accessibilityLabel: 'Email', placeholder: 'you@example.com' }) },
    { name: 'aria-label', tree: textInput({ 'aria-label': 'Email' }) },
    {
      name: 'aria-labelledby',
      tree: h('View', {}, text('Email', { nativeID: 'email' }), textInput({ 'aria-labelledby': 'email' })),
    },
  ],
  invalid: [
    { name: 'placeholder only', tree: textInput({ placeholder: 'Search' }), messages: ['named only by its placeholder ("Search")'] },
    { name: 'nothing at all', tree: textInput(), messages: ['has no accessible name'] },
    { name: 'its value is not its name', tree: h('TextInput', { accessible: true }, 'typed text'), messages: ['has no accessible name'] },
  ],
});
