import { describe, expect, it } from 'vitest';
import { accessibleName } from '../src/name';
import { readTree, visibleElements } from '../src/tree';
import { h, image, text } from './helpers';

function nameOf(tree: ReturnType<typeof h>, testID = 'target'): string {
  const root = readTree(tree);
  const target = visibleElements(root).find((e) => e.props.testID === testID);
  if (!target) throw new Error('no target');
  return accessibleName(target, root);
}

describe('accessibleName', () => {
  it('prefers labelledby, then aria-label, then accessibilityLabel, then content', () => {
    const tree = h('View', {}, text('Delete', { nativeID: 'del' }), h('View', { testID: 'target', 'aria-labelledby': 'del', 'aria-label': 'X' }, text('Y')));
    expect(nameOf(tree)).toBe('Delete');
    expect(nameOf(h('View', { testID: 'target', 'aria-label': 'Close', accessibilityLabel: 'Other' }))).toBe('Close');
    expect(nameOf(h('View', { testID: 'target', accessibilityLabel: 'Close' }, text('X')))).toBe('Close');
  });

  it('accepts accessibilityLabelledBy as a list (Android)', () => {
    const tree = h('View', {}, text('Price', { nativeID: 'p' }), text('Min', { nativeID: 'm' }), h('TextInput', { testID: 'target', accessibilityLabelledBy: ['p', 'm'] }));
    expect(nameOf(tree)).toBe('Price Min');
  });

  it('collects text and labelled images, skipping hidden parts, collapsing spaces', () => {
    const tree = h('View', { testID: 'target' }, text('  Boer\n goat '), image({ alt: 'photo' }), text('secret', { 'aria-hidden': true }), text('₹9,000'));
    expect(nameOf(tree)).toBe('Boer goat photo ₹9,000');
  });

  it('falls back to content when labelledby points nowhere', () => {
    expect(nameOf(h('View', { testID: 'target', 'aria-labelledby': 'missing' }, text('Save')))).toBe('Save');
  });
});
