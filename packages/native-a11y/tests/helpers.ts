/**
 * Fixture trees shaped like what React Native renders under Jest: host views with the
 * props React Native gives them. tests/integration checks the same shapes against a
 * real React Native render.
 */
import { describe, expect, it } from 'vitest';
import { checkAccessibility } from '../src/check';
import type { AuditRule } from '../src/rule';
import { rules } from '../src/rules';

export interface Node {
  readonly type: unknown;
  readonly props: Readonly<Record<string, unknown>>;
  readonly children: readonly (Node | string)[];
}

const noop = (): void => undefined;

/** A host view, such as `h('View', { testID: 'x' }, h('Text', {}, 'Hi'))`. */
export function h(type: string, props: Record<string, unknown> = {}, ...children: (Node | string)[]): Node {
  return { type, props, children };
}

/** A component node, as react-test-renderer shows it (test-renderer leaves these out). */
export function component(name: string, ...children: (Node | string)[]): Node {
  const type = function namedComponent(): null {
    return null;
  };
  Object.defineProperty(type, 'name', { value: name });
  return { type, props: {}, children };
}

/** What <Pressable> renders: a View with Pressability's handlers and accessible: true. */
export function pressable(props: Record<string, unknown> = {}, ...children: (Node | string)[]): Node {
  return component(
    'Pressable',
    h(
      'View',
      {
        accessible: true,
        focusable: true,
        onClick: noop,
        onResponderGrant: noop,
        onResponderRelease: noop,
        onStartShouldSetResponder: () => true,
        ...props,
      },
      ...children,
    ),
  );
}

export function text(content: string, props: Record<string, unknown> = {}): Node {
  return h('Text', { accessible: true, ...props }, content);
}

export function textInput(props: Record<string, unknown> = {}): Node {
  return component('TextInput', h('TextInput', { accessible: true, onClick: noop, ...props }));
}

export function image(props: Record<string, unknown> = {}): Node {
  return h('Image', { source: { uri: 'https://example.com/a.png' }, ...props });
}

/** Runs one rule on valid and invalid trees. Messages are matched as substrings. */
export function testRule(
  rule: AuditRule,
  cases: {
    readonly valid: readonly { readonly name: string; readonly tree: Node; readonly options?: Record<string, unknown> }[];
    readonly invalid: readonly {
      readonly name: string;
      readonly tree: Node;
      readonly options?: Record<string, unknown>;
      readonly messages: readonly string[];
    }[];
  },
): void {
  const run = (tree: Node, options?: Record<string, unknown>): string[] =>
    checkAccessibility(tree, {
      // Only the rule under test runs.
      rules: Object.fromEntries(
        rules.map(({ id }) => [id, id === rule.id ? (options ? ['error', options] : 'error') : 'off']),
      ),
    }).map((violation) => violation.message);

  describe(rule.id, () => {
    for (const valid of cases.valid) {
      it(`valid: ${valid.name}`, () => {
        expect(run(valid.tree, valid.options)).toEqual([]);
      });
    }
    for (const invalid of cases.invalid) {
      it(`invalid: ${invalid.name}`, () => {
        const messages = run(invalid.tree, invalid.options);
        expect(messages).toHaveLength(invalid.messages.length);
        invalid.messages.forEach((expected, i) => expect(messages[i]).toContain(expected));
      });
    }
  });
}
