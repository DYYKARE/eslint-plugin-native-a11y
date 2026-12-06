import rule from '../../src/rules/adjustable-has-value';
import { h, testRule } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'accessibilityValue now', tree: h('View', { role: 'slider', accessibilityValue: { min: 0, max: 100, now: 40 } }) },
    { name: 'accessibilityValue text', tree: h('View', { accessibilityRole: 'adjustable', accessibilityValue: { text: 'Medium' } }) },
    { name: 'aria-valuenow', tree: h('View', { role: 'progressbar', 'aria-valuenow': 3 }) },
    { name: 'native slider with a numeric value', tree: h('RNCSlider', { accessibilityRole: 'adjustable', value: 0.4 }) },
  ],
  invalid: [
    { name: 'slider without a value', tree: h('View', { role: 'slider' }), messages: ['has the role "slider" but no value'] },
    { name: 'min and max but no now', tree: h('View', { role: 'progressbar', accessibilityValue: { min: 0, max: 10 } }), messages: ['no value'] },
  ],
});
