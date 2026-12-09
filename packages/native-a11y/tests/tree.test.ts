import { describe, expect, it } from 'vitest';
import { checkAccessibility } from '../src/check';
import { describePath, flattenStyle, readTree, visibleElements } from '../src/tree';
import { component, h, pressable, text, type Node } from './helpers';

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

  describe("test-renderer's unstable_fiber (RNTL 14 keeps host elements only)", () => {
    // A host node the way test-renderer gives it: no component nodes, only a fiber
    // whose `return` chain runs through the components up to the next host fiber.
    type Fiber = { type: unknown; elementType?: unknown; return: Fiber | null };
    const fiberChain = (...types: unknown[]): Fiber => {
      let parent: Fiber | null = null;
      for (const type of types) parent = { type, return: parent };
      return { type: 'host', return: parent };
    };
    const named = (name: string): (() => null) => Object.defineProperty(() => null, 'name', { value: name });
    const hostWithFiber = (type: string, props: Record<string, unknown>, fiber: () => unknown, ...children: Node[]): Node =>
      Object.defineProperty({ type, props, children }, 'unstable_fiber', { get: fiber, enumerable: true });

    it('recovers component names, stopping at the nearest host fiber', () => {
      const card = hostWithFiber(
        'View',
        { testID: 'card' },
        // outermost first: a host above, then ListingCard, memo(Inner), forwardRef(Pressable), RN's View
        () => fiberChain('RCTView', named('ListingCard'), { $$typeof: 'memo', type: named('Inner') },
          { render: named('Pressable') }, named('View')),
      );
      const screenFiber = () => fiberChain(named('ListingScreen'), named('View'));
      const root = readTree({ type: '', props: {}, children: [hostWithFiber('View', {}, screenFiber, card)] });
      const found = visibleElements(root).find((e) => e.props.testID === 'card');
      expect(found?.components).toEqual(['ListingCard', 'Inner', 'Pressable', 'View']);
      expect(found && describePath(found)).toBe('ListingScreen > View > Pressable > View[testID="card"]');
    });

    it('skips context providers and consumers in the fiber chain', () => {
      // React Native's Text renders <TextAncestorContext value={true}> right above its host,
      // and a dev build sets the context's displayName.
      const context = { $$typeof: 'react.context', displayName: 'TextAncestorContext', _currentValue: false };
      const consumer = { $$typeof: 'react.consumer', _context: context, displayName: 'ThemeConsumer' };
      const label = hostWithFiber('Text', {}, () => fiberChain('RCTView', named('Greeting'), named('Text'), consumer, context));
      const found = visibleElements(readTree({ type: '', props: {}, children: [label] }))[0];
      expect(found?.components).toEqual(['Greeting', 'Text']);
      expect(found && describePath(found)).toBe('Greeting > Text');
    });

    it('falls back to host-only paths when the fiber is missing or throws', () => {
      const missing = hostWithFiber('View', { testID: 'a' }, () => null);
      const throwing = hostWithFiber('View', { testID: 'b' }, () => {
        throw new Error('internal changed');
      });
      const odd = hostWithFiber('View', { testID: 'c' }, () => ({ type: 'host', return: 'not a fiber' }));
      const elements = visibleElements(readTree({ type: '', props: {}, children: [missing, throwing, odd] }));
      expect(elements.map((e) => [e.components, describePath(e)])).toEqual([
        [[], 'View[testID="a"]'],
        [[], 'View[testID="b"]'],
        [[], 'View[testID="c"]'],
      ]);
    });

    it('prefers component nodes when the renderer has them (react-test-renderer)', () => {
      const host = hostWithFiber('View', { testID: 'x' }, () => fiberChain(named('FromFiber')));
      const root = readTree(component('FromTree', host));
      expect(visibleElements(root)[0]?.components).toEqual(['FromTree']);
    });
  });

  it("skips React Native's own same-name wrapper in paths", () => {
    const root = readTree(component('Settings', component('View', h('View', {}, component('Text', h('Text', {}, 'Hi'))))));
    const [view, label] = visibleElements(root);
    expect(view && describePath(view)).toBe('Settings > View');
    expect(label && describePath(label)).toBe('Settings > View > Text');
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
