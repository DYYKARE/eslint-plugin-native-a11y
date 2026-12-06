import { describe, expect, it } from 'vitest';
import { formatViolations } from '../src/format';
import { checkAccessibility } from '../src/check';
import { component, h, pressable, text } from './helpers';

// The real Vitest entry: it extends `expect` and adds the matcher's types.
import '../src/vitest.mjs';

const good = component('Screen', h('View', {}, pressable({ accessibilityRole: 'button' }, text('Save'))));
const bad = component('Screen', h('View', {}, pressable({ testID: 'close' })));

describe('toBeAccessible', () => {
  it('passes on an accessible tree, and supports .not', () => {
    expect(good).toBeAccessible();
    expect(bad).not.toBeAccessible();
  });

  it('fails with a numbered list of problems', () => {
    expect(() => expect(bad).toBeAccessible()).toThrow(/Found 2 accessibility problems/);
  });

  it('takes options', () => {
    expect(bad).not.toBeAccessible({ rules: { 'pressable-has-name': 'off' } });
    expect(bad).toBeAccessible({ rules: { 'pressable-has-name': 'off', 'pressable-has-role': 'off' } });
  });
});

describe('formatViolations', () => {
  it('lists rule, WCAG, message, fix, path and docs', () => {
    expect(formatViolations(checkAccessibility(bad))).toMatchInlineSnapshot(`
      "Found 2 accessibility problems:

      1. pressable-has-name (WCAG 4.1.2)
         <Pressable testID="close"> can be pressed but has no accessible name, so screen readers say only "button".
         Fix: Add accessibilityLabel or aria-label, or put text inside it.
         At: Screen > View > Pressable > View[testID="close"]
         Docs: https://github.com/imssurya/eslint-plugin-native-a11y/blob/main/packages/native-a11y/docs/rules/pressable-has-name.md
      2. pressable-has-role (WCAG 4.1.2)
         <Pressable testID="close"> can be pressed but has no role, so screen readers don't say it's a button or a link.
         Fix: Add accessibilityRole="button" (or role="button"); use "link" for navigation.
         At: Screen > View > Pressable > View[testID="close"]
         Docs: https://github.com/imssurya/eslint-plugin-native-a11y/blob/main/packages/native-a11y/docs/rules/pressable-has-role.md"
    `);
  });
});
