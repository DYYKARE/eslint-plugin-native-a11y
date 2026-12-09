/**
 * Reads a rendered React Native tree from any test renderer and turns it into host
 * elements: the native views (`View`, `Text`, `TextInput`, `Image`…) that iOS and
 * Android actually expose to screen readers.
 *
 * Accepted input:
 * - test-renderer `TestInstance` (React Native Testing Library 14: `screen.root`)
 * - react-test-renderer `ReactTestInstance` (RNTL 13, or `renderer.root`)
 * - a renderer or screen object with a `root` property
 * - `toJSON()` output (an element, an array of elements, or null)
 *
 * Component nodes (a function or object `type`) are walked through; only their names
 * are kept, for readable error paths. test-renderer (RNTL 14) keeps host elements only,
 * so there the names come from each element's `unstable_fiber`, when it has one.
 */

export interface HostElement {
  /** The native view type, such as `View`, `Text` or `TextInput`. */
  readonly type: string;
  readonly props: Readonly<Record<string, unknown>>;
  readonly children: readonly HostChild[];
  readonly parent: HostElement | null;
  /** Names of the components that rendered this element, outermost first. */
  readonly components: readonly string[];
}

export type HostChild = HostElement | string;

interface MutableHostElement {
  type: string;
  props: Readonly<Record<string, unknown>>;
  children: HostChild[];
  parent: HostElement | null;
  components: readonly string[];
}

/** The synthetic element that holds a tree's top-level host elements. */
export const ROOT_TYPE = '#root';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** A node from any of the renderers: something with a type and props. */
function isRenderedNode(value: unknown): value is Record<string, unknown> {
  return isRecord(value) && 'type' in value && 'props' in value;
}

function componentName(type: unknown): string | undefined {
  if (typeof type === 'function') {
    const named: unknown = Reflect.get(type, 'displayName') ?? Reflect.get(type, 'name');
    return typeof named === 'string' && named !== '' ? named : undefined;
  }
  if (isRecord(type)) {
    const displayName: unknown = type.displayName;
    if (typeof displayName === 'string' && displayName !== '') return displayName;
    // memo() and forwardRef() wrap the real component.
    return componentName(type.type) ?? componentName(type.render);
  }
  return undefined;
}

/**
 * Names of the components between a host element and its nearest host ancestor, outermost
 * first, read from test-renderer's `unstable_fiber` by walking `return` up to the next
 * host (string type) fiber. That's an unstable React internal, so anything unexpected
 * gives `undefined` and the path keeps host elements only.
 */
function isComponentType(type: unknown): boolean {
  return typeof type === 'function' || (isRecord(type) && ('type' in type || 'render' in type));
}

function fiberComponents(node: Record<string, unknown>): readonly string[] | undefined {
  try {
    if (!('unstable_fiber' in node)) return undefined;
    const fiber: unknown = Reflect.get(node, 'unstable_fiber');
    if (!isRecord(fiber)) return undefined;
    const names: string[] = [];
    let current: unknown = fiber.return;
    for (let steps = 0; isRecord(current) && steps < 1000; steps += 1) {
      if (typeof current.type === 'string') break;
      // Components only: functions and classes, and memo/forwardRef objects (which carry
      // `type` or `render`). Context providers and consumers are objects with a
      // displayName too, but react-test-renderer never lists them, so skip them.
      if (isComponentType(current.type) || isComponentType(current.elementType)) {
        const name = componentName(current.type) ?? componentName(current.elementType);
        if (name !== undefined) names.unshift(name);
      }
      current = current.return;
    }
    return names;
  } catch {
    return undefined;
  }
}

function childrenOf(node: Record<string, unknown>): readonly unknown[] {
  const children: unknown = node.children;
  if (Array.isArray(children)) return children;
  if (children === null || children === undefined) return [];
  return [children];
}

function propsOf(node: Record<string, unknown>): Readonly<Record<string, unknown>> {
  const props: unknown = node.props;
  return isRecord(props) ? props : {};
}

function appendChildren(
  parent: MutableHostElement,
  nodes: readonly unknown[],
  components: readonly string[],
): void {
  for (const node of nodes) {
    if (typeof node === 'string') {
      parent.children.push(node);
      continue;
    }
    if (typeof node === 'number') {
      parent.children.push(String(node));
      continue;
    }
    if (!isRenderedNode(node)) continue;
    const { type } = node;
    if (typeof type === 'string' && type !== '') {
      const element: MutableHostElement = {
        type,
        props: propsOf(node),
        children: [],
        parent,
        // react-test-renderer passes component nodes, so `components` is already filled;
        // test-renderer has none, so ask its fiber.
        components: components.length > 0 ? components : (fiberComponents(node) ?? components),
      };
      parent.children.push(element);
      appendChildren(element, childrenOf(node), []);
    } else {
      // A component (react-test-renderer) or test-renderer's container (type ""):
      // its children belong to the nearest host parent.
      const name = componentName(type);
      appendChildren(parent, childrenOf(node), name === undefined ? components : [...components, name]);
    }
  }
}

/** Unwraps a renderer or screen (`.root`) and builds the host tree. */
export function readTree(input: unknown): HostElement {
  const root: MutableHostElement = {
    type: ROOT_TYPE,
    props: {},
    children: [],
    parent: null,
    components: [],
  };
  let value: unknown = input;
  // A renderer (`create()`) or RNTL's `screen`: the tree is its `root`.
  if (isRecord(value) && !isRenderedNode(value) && 'root' in value) {
    try {
      value = Reflect.get(value, 'root');
    } catch {
      // react-test-renderer throws when the component rendered nothing: an empty tree.
      return root;
    }
  }
  if (value === null || value === undefined) return root;
  if (!Array.isArray(value) && !isRenderedNode(value)) {
    throw new TypeError(
      'native-a11y: expected a rendered tree, such as `screen.root` from React Native Testing Library, `renderer.root` from react-test-renderer, or `toJSON()` output.',
    );
  }
  appendChildren(root, Array.isArray(value) ? value : [value], []);
  return root;
}

/** Every host element in the tree, depth first, skipping hidden subtrees. */
export function visibleElements(root: HostElement): HostElement[] {
  const out: HostElement[] = [];
  const visit = (element: HostElement): void => {
    for (const child of element.children) {
      if (typeof child === 'string' || isHidden(child)) continue;
      out.push(child);
      visit(child);
    }
  };
  visit(root);
  return out;
}

/** Visible host descendants of an element (not the element itself). */
export function visibleDescendants(element: HostElement): HostElement[] {
  return visibleElements(element);
}

/**
 * True when screen readers skip this element and everything inside it.
 * `aria-hidden` hides on both platforms; `accessibilityElementsHidden` (iOS) and
 * `importantForAccessibility="no-hide-descendants"` (Android) each hide on one,
 * and a test can't tell which platform matters, so either counts here.
 */
export function isHidden(element: HostElement): boolean {
  const { props } = element;
  if (props['aria-hidden'] === true || props.accessibilityElementsHidden === true) return true;
  if (props.importantForAccessibility === 'no-hide-descendants') return true;
  return flattenStyle(props.style).display === 'none';
}

/** Merges a React Native `style` prop (objects, nested arrays, falsy values). */
export function flattenStyle(style: unknown): Readonly<Record<string, unknown>> {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>(
      (merged, item) => Object.assign(merged, flattenStyle(item)),
      {},
    );
  }
  return isRecord(style) ? style : {};
}

/** Every host element in the whole tree, hidden or not (for `nativeID` lookups). */
export function allElements(root: HostElement): HostElement[] {
  const out: HostElement[] = [];
  const visit = (element: HostElement): void => {
    for (const child of element.children) {
      if (typeof child === 'string') continue;
      out.push(child);
      visit(child);
    }
  };
  visit(root);
  return out;
}

/** "LoginScreen > View > View[testID="close"]": where an element is, for messages. */
export function describePath(element: HostElement): string {
  const parts: string[] = [];
  let current: HostElement | null = element;
  while (current !== null && current.type !== ROOT_TYPE) {
    const { testID, nativeID } = current.props;
    const id = typeof testID === 'string' ? `[testID="${testID}"]` : typeof nativeID === 'string' ? `[nativeID="${nativeID}"]` : '';
    parts.unshift(`${current.type}${id}`);
    // React Native's own `View` / `Text` components render a host of the same name;
    // repeating it says nothing, so show the nearest component with another name.
    const type = current.type;
    const nearestComponent = [...current.components].reverse().find((name) => name !== type);
    if (nearestComponent !== undefined) parts.unshift(nearestComponent);
    current = current.parent;
  }
  return parts.join(' > ');
}
