import rule from '../../src/rules/no-test-id-as-label';
import { jsxTester } from '../helpers/rule-tester';

jsxTester.run('no-test-id-as-label', rule, {
  valid: [
    '<Pressable testID="login-button" accessibilityLabel="Log in" />',
    '<Pressable testID="login-button" />',
    '<Pressable accessibilityLabel="Log in" />',
    '<Pressable testID={id} accessibilityLabel={label} />',
    '<Pressable testID={`row-${id}`} accessibilityLabel={`Open ${name}`} />',
    '<Pressable testID="" accessibilityLabel="" />',
  ],
  invalid: [
    {
      code: '<Pressable testID="login_button" accessibilityLabel="login_button" />',
      errors: [{ messageId: 'sameAsTestId', data: { prop: 'accessibilityLabel' } }],
    },
    {
      code: '<Pressable testID="Submit" aria-label=" Submit " />',
      errors: [{ messageId: 'sameAsTestId', data: { prop: 'aria-label' } }],
    },
    {
      code: '<Pressable testID={ids.save} accessibilityLabel={ids.save} />',
      errors: [{ messageId: 'sameAsTestId', data: { prop: 'accessibilityLabel' } }],
    },
  ],
});
