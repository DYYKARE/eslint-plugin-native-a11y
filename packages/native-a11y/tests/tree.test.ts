import { describe, expect, it } from 'vitest';
import { checkAccessibility } from '../src/check';
import { describePath, flattenStyle, readTree, visibleElements } from '../src/tree';
import { component, h, pressable, text } from './helpers';

describe('readTree', () => {
  it('unwraps a renderer or screen object (`.root`)', () => {
    const root = readTree({ root: h('View', { testID: 'a' }) });
    expect(visibleElements(root).map((e) => e.props.testID)).toEqual(['a']);
  });

  it('treats a renderer whose root throws (rendered nothing) as an empty tree', () => {
    const renderer = {
      get root(): never {
        throw new Error("Can't access .root on unmounted test renderer");
      },
    };
    expect(visibleElements(readTree(renderer))).toEqual([]);
  });

  it('reads toJSON() output: an array, or null', () => {
    expect(visibleElements(readTree([h('View'), h('Text', {}, 'Hi')])).map((e) => e.type)).toEqual(['View', 'Text']);
    expect(visibleElements(readTree(null))).toEqual([]);
  });

  it('walks through component nodes and keeps their names for paths', () => {
    const root = readTree(component('LoginScreen', h('View', {}, pressable({ testID: 'close' }))));
    const close = visibleElements(root).find((e) => e.props.testID === 'close');
    expect(close?.components).toEqual(['Pressable']);
    expect(close && describePath(close)).toBe('LoginScreen > View > Pressable > View[testID="close"]');
  });

  it("reads test-renderer's container (type '') as a pass-through", () => {
    expect(visibleElements(readTree({ type: '', props: {}, children: [h('View')] })).map((e) => e.type)).toEqual(['View']);
  });

  it('keeps numbers as text and ignores null children', () => {
    const root = readTree({ type: 'Text', props: {}, children: [3, null, ' goats'] });
    expect(root.children[0]).toMatchObject({ children: ['3', ' goats'] });
  });

  it('rejects things that are not a rendered tree', () => {
    expect(() => readTree('<View />')).toThrow(/expected a rendered tree/);
  });

  it('skips hidden subtrees', () => {
    const tree = h(
      'View',
      {},
      h('View', { 'aria-hidden': true }, h('View', { testID: 'a' })),
      h('View', { accessibilityElementsHidden: true }, h('View', { testID: 'b' })),
      h('View', { importantForAccessibility: 'no-hide-descendants' }, h('View', { testID: 'c' })),
      h('View', { style: [{ display: 'none' }] }, h('View', { testID: 'd' })),
      h('View', { testID: 'shown' }),
    );
    const ids = visibleElements(readTree(tree)).map((e) => e.props.testID).filter(Boolean);
    expect(ids).toEqual(['shown']);
  });
});

describe('flattenStyle', () => {
  it('merges nested arrays and ignores falsy items, last one wins', () => {
    expect(flattenStyle([{ width: 10, height: 5 }, false, [null, { width: 20 }]])).toEqual({ width: 20, height: 5 });
    expect(flattenStyle(undefined)).toEqual({});
  });
});

describe('checkAccessibility on a whole screen', () => {
  it('reports problems in tree order with paths', () => {
    const screen = component(
      'Settings',
      h('View', {}, pressable({ testID: 'back' }), h('Text', { accessibilityRole: 'header' }, 'Settings'), text('Total', { allowFontScaling: false })),
    );
    expect(checkAccessibility(screen).map((v) => `${v.rule} @ ${v.path}`)).toEqual([
      'pressable-has-name @ Settings > View > Pressable > View[testID="back"]',
      'pressable-has-role @ Settings > View > Pressable > View[testID="back"]',
      'no-disabled-font-scaling @ Settings > View > Text',
    ]);
  });
});
