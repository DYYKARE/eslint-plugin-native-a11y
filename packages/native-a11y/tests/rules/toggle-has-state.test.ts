import rule from '../../src/rules/toggle-has-state';
import { h, pressable, testRule, text } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'checkbox with accessibilityState', tree: pressable({ role: 'checkbox', accessibilityState: { checked: true } }, text('Pregnant only')) },
    { name: 'mixed', tree: pressable({ role: 'checkbox', 'aria-checked': 'mixed' }, text('All')) },
    { name: 'switch false', tree: pressable({ accessibilityRole: 'switch', accessibilityState: { checked: false } }, text('Wi-Fi')) },
    { name: 'React Native Switch reports its own state', tree: h('RCTSwitch', { accessibilityRole: 'switch', value: true }) },
    { name: 'not a toggle', tree: pressable({ role: 'button' }, text('Save')) },
  ],
  invalid: [
    { name: 'checkbox without state', tree: pressable({ role: 'checkbox' }, text('Pregnant only')), messages: ['has the role "checkbox" but no checked state'] },
    { name: 'checked as a string', tree: pressable({ role: 'radio', 'aria-checked': 'true' }, text('Goat')), messages: ['no checked state'] },
  ],
});
