import rule from '../../src/rules/no-disabled-font-scaling';
import { jsxTester } from '../helpers/rule-tester';

jsxTester.run('no-disabled-font-scaling', rule, {
  valid: [
    '<Text>Hello</Text>',
    '<Text allowFontScaling>Hello</Text>',
    '<Text allowFontScaling={true}>Hello</Text>',
    '<Text allowFontScaling={isScalable}>Hello</Text>',
    '<Text maxFontSizeMultiplier={2}>Hello</Text>',
    '<Text maxFontSizeMultiplier={3.1}>Hello</Text>',
    '<Text maxFontSizeMultiplier={0}>Hello</Text>',
    '<Text maxFontSizeMultiplier={null}>Hello</Text>',
    '<Text maxFontSizeMultiplier={limit}>Hello</Text>',
    { code: '<Text maxFontSizeMultiplier={1.5}>Hello</Text>', options: [{ minimumMultiplier: 1.5 }] },
  ],
  invalid: [
    { code: '<Text allowFontScaling={false}>Hello</Text>', errors: [{ messageId: 'disabled' }] },
    { code: '<TextInput allowFontScaling="false" />', errors: [{ messageId: 'disabled' }] },
    {
      code: '<Text maxFontSizeMultiplier={1}>Hello</Text>',
      errors: [{ messageId: 'capped', data: { value: '1', percent: '100', minimum: '2' } }],
    },
    {
      code: '<Text maxFontSizeMultiplier={1.3}>Hello</Text>',
      errors: [{ messageId: 'capped', data: { value: '1.3', percent: '130', minimum: '2' } }],
    },
    {
      code: '<Text maxFontSizeMultiplier={1.5}>Hello</Text>',
      options: [{ minimumMultiplier: 1.75 }],
      errors: [{ messageId: 'capped', data: { value: '1.5', percent: '150', minimum: '1.75' } }],
    },
  ],
});
