import rule from '../../src/rules/switch-has-name';
import { h, testRule } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'switch with a label', tree: h('RCTSwitch', { accessibilityRole: 'switch', accessibilityLabel: 'Wi-Fi', value: true }) },
    { name: 'switch with aria-label', tree: h('AndroidSwitch', { 'aria-label': 'Bluetooth', value: false }) },
    { name: 'not a switch', tree: h('View', { accessible: true }) },
  ],
  invalid: [
    { name: 'switch without a label', tree: h('RCTSwitch', { accessibilityRole: 'switch', value: true }), messages: ['is a switch but has no accessible name'] },
    { name: 'Android switch without a label', tree: h('AndroidSwitch', { value: false }), messages: ['is a switch but has no accessible name'] },
  ],
});
