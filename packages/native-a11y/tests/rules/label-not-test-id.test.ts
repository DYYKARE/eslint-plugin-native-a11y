import rule from '../../src/rules/label-not-test-id';
import { pressable, testRule, text } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'different', tree: pressable({ testID: 'login-button', accessibilityLabel: 'Log in' }) },
    { name: 'no label', tree: pressable({ testID: 'login-button' }, text('Log in')) },
  ],
  invalid: [
    { name: 'the same', tree: pressable({ testID: 'login_button', accessibilityLabel: 'login_button' }), messages: ['uses its testID as the label'] },
  ],
});
