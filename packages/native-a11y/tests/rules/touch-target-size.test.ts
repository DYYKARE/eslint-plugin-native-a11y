import rule from '../../src/rules/touch-target-size';
import { pressable, testRule } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'no explicit size', tree: pressable({ accessibilityLabel: 'Close' }) },
    { name: '24×24', tree: pressable({ style: { width: 24, height: 24 } }) },
    { name: 'small, with hitSlop', tree: pressable({ style: { width: 16, height: 16 }, hitSlop: 10 }) },
    { name: 'style arrays', tree: pressable({ style: [{ width: 12 }, [null, { width: 30, height: 30 }]] }) },
    { name: 'percentages are not checked', tree: pressable({ style: { width: '10%', height: 10, minHeight: 10 }, hitSlop: { top: 10, bottom: 10 } }) },
  ],
  invalid: [
    { name: '20×20', tree: pressable({ style: { width: 20, height: 20 } }), messages: ['touch area of 20×20'] },
    {
      name: 'hitSlop on one side only',
      tree: pressable({ style: { width: 16, height: 16 }, hitSlop: { top: 10, bottom: 10 } }),
      messages: ['touch area of 16×36'],
    },
    { name: 'a 44 minimum', tree: pressable({ style: { width: 40, height: 40 } }), options: { minimum: 44 }, messages: ['smaller than 44×44'] },
  ],
});
