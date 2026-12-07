import rule from '../../src/rules/no-hint-repeats-label';
import { jsxTester, tsxTester } from '../helpers/rule-tester';

jsxTester.run('no-hint-repeats-label', rule, {
  valid: [
    '<Pressable accessibilityLabel="Save" accessibilityHint="Saves your changes" />',
    '<Pressable accessibilityLabel="Save" />',
    '<Pressable accessibilityHint="Saves your changes" />',
    '<Pressable aria-label="Delete" accessibilityHint="Removes the photo from the album" />',
    // Dynamic values may differ at runtime: only the same expression is reported.
    '<Pressable accessibilityLabel={label} accessibilityHint={hint} />',
    '<Pressable accessibilityLabel={t("save")} accessibilityHint={t("save.hint")} />',
    '<Pressable accessibilityLabel="Save" accessibilityHint={hint} />',
    // A hint that starts with the label still adds something.
    '<Pressable accessibilityLabel="Save" accessibilityHint="Save and close" />',
    // Empty values are other rules\' business.
    '<Pressable accessibilityLabel="" accessibilityHint="" />',
    // A spread may set either prop; only what is written here is compared.
    '<Pressable {...props} accessibilityHint="Opens settings" />',
  ],
  invalid: [
    {
      code: '<Pressable accessibilityLabel="Save" accessibilityHint="Save" />',
      errors: [{ messageId: 'repeatsLabel', data: { prop: 'accessibilityLabel' } }],
    },
    {
      // Case, spaces and a full stop don't change what people hear.
      code: '<Pressable accessibilityLabel="Add to cart" accessibilityHint="  add to  cart. " />',
      errors: [{ messageId: 'repeatsLabel', data: { prop: 'accessibilityLabel' } }],
    },
    {
      code: '<Pressable aria-label="Delete" accessibilityHint="Delete" />',
      errors: [{ messageId: 'repeatsLabel', data: { prop: 'aria-label' } }],
    },
    {
      code: '<Pressable accessibilityLabel={item.title} accessibilityHint={item.title} />',
      errors: [{ messageId: 'repeatsLabel', data: { prop: 'accessibilityLabel' } }],
    },
    {
      // Reported once, even when both label props repeat it.
      code: '<Pressable accessibilityLabel="Play" aria-label="Play" accessibilityHint="Play" />',
      errors: [{ messageId: 'repeatsLabel', data: { prop: 'accessibilityLabel' } }],
    },
    {
      code: '<Pressable {...props} accessibilityLabel="Next" accessibilityHint="Next" />',
      errors: [{ messageId: 'repeatsLabel', data: { prop: 'accessibilityLabel' } }],
    },
  ],
});

tsxTester.run('no-hint-repeats-label (TSX)', rule, {
  valid: ['const f = (p: Props) => <Pressable accessibilityLabel={p.label} accessibilityHint={p.hint} />;'],
  invalid: [
    {
      code: 'const f = () => <Pressable accessibilityLabel={"Save" as const} accessibilityHint="Save" />;',
      errors: [{ messageId: 'repeatsLabel', data: { prop: 'accessibilityLabel' } }],
    },
  ],
});
