import rule from '../../src/rules/no-disabled-font-scaling';
import { testRule, text, textInput } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'default text', tree: text('Total') },
    { name: 'multiplier 2', tree: text('Total', { maxFontSizeMultiplier: 2 }) },
    { name: 'multiplier 0 means no limit', tree: text('Total', { maxFontSizeMultiplier: 0 }) },
    { name: 'a lower minimum', tree: text('Tab', { maxFontSizeMultiplier: 1.5 }), options: { minimumMultiplier: 1.5 } },
  ],
  invalid: [
    { name: 'allowFontScaling false', tree: text('Total', { allowFontScaling: false }), messages: ['ignores the text size people chose'] },
    { name: 'a 1.3 cap', tree: text('Tab', { maxFontSizeMultiplier: 1.3 }), messages: ['caps text at 130%'] },
    { name: 'a text input', tree: textInput({ accessibilityLabel: 'Amount', allowFontScaling: false }), messages: ['allowFontScaling={false}'] },
  ],
});
