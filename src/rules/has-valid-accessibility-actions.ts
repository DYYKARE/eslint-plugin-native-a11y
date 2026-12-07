import type * as JSX from 'estree-jsx';
import { createRule, optionsSchema } from '../util/create-rule';
import { getProp } from '../util/jsx';
import {
  attributeExpression,
  isDynamicReference,
  isFunctionNode,
  objectEntries,
  staticValue,
  unwrap,
} from '../util/static-value';

/** Actions screen readers know. Any other action needs a `label`. */
const STANDARD_ACTIONS = ['magicTap', 'escape', 'activate', 'increment', 'decrement', 'longpress'];

/** `x.nativeEvent.actionName` or `nativeEvent.actionName` as a member expression. */
function isActionNameMember(node: JSX.Node): boolean {
  if (node.type !== 'MemberExpression' || node.computed) return false;
  if (node.property.type !== 'Identifier' || node.property.name !== 'actionName') return false;
  const object = unwrap(node.object);
  if (object.type === 'Identifier') return object.name === 'nativeEvent';
  return (
    object.type === 'MemberExpression' &&
    !object.computed &&
    object.property.type === 'Identifier' &&
    object.property.name === 'nativeEvent'
  );
}

/** The same read, also through optional chaining and TypeScript wrappers. */
function isActionNameRead(node: JSX.Node): boolean {
  const inner = unwrap(node);
  return isActionNameMember(inner.type === 'ChainExpression' ? unwrap(inner.expression) : inner);
}

function isNodeLike(value: unknown): value is JSX.Node {
  return typeof value === 'object' && value !== null && typeof Reflect.get(value, 'type') === 'string';
}

/** Calls `visit` on every node under `root`, entering nested functions only when asked. */
function walk(root: JSX.Node, visit: (node: JSX.Node) => void, intoFunctions: boolean): void {
  for (const [key, value] of Object.entries(root)) {
    if (key === 'parent') continue;
    for (const child of Array.isArray(value) ? value : [value]) {
      if (!isNodeLike(child)) continue;
      visit(child);
      if (intoFunctions || !isFunctionNode(child)) walk(child, visit, intoFunctions);
    }
  }
}

/**
 * The action names an inline `onAccessibilityAction` handles in a `switch` on
 * `event.nativeEvent.actionName`, or `undefined` when that can't be known: the
 * handler is not an inline function, has no such `switch`, has a `default`, a
 * `case` that is not a string, or reads `actionName` anywhere else.
 */
function handledActions(handler: JSX.Node | undefined): Set<string> | undefined {
  if (handler === undefined) return undefined;
  const fn = unwrap(handler);
  if (fn.type !== 'ArrowFunctionExpression' && fn.type !== 'FunctionExpression') return undefined;
  if (fn.body.type !== 'BlockStatement') return undefined;

  const handled = new Set<string>();
  let switches = 0;
  let unknown = false;
  walk(
    fn.body,
    (node) => {
      if (node.type !== 'SwitchStatement' || !isActionNameRead(node.discriminant)) return;
      switches += 1;
      for (const branch of node.cases) {
        const value = branch.test ? staticValue(branch.test) : undefined;
        if (value?.known === true && typeof value.value === 'string') handled.add(value.value);
        else unknown = true; // `default:` or a case that isn't a string
      }
    },
    false,
  );
  // A read outside the switches (`if (actionName === 'x')`, a nested callback) may
  // handle more actions, so only the switches' own reads are allowed.
  let reads = 0;
  walk(fn.body, (node) => {
    if (isActionNameMember(node)) reads += 1;
  }, true);
  if (switches === 0 || unknown || reads !== switches) return undefined;
  return handled;
}

export default createRule('has-valid-accessibility-actions', {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce that `accessibilityActions` is a non-empty array of `{ name, label }` actions, handled by an `onAccessibilityAction` function.',
    },
    schema: optionsSchema({}, { allowUnknown: true }),
    messages: {
      handlerNotFunction:
        'accessibilityActions: has accessibilityActions but onAccessibilityAction is not a function',
      actionsMissing:
        'accessibilityActions: has onAccessibilityAction function but no accessibilityActions Array',
      notArray: 'accessibilityActions: value must be an Array',
      emptyArray: 'accessibilityActions: Array cannot be empty',
      missingName: 'accessibilityActions: action missing name',
      missingLabel: 'accessibilityActions: custom action "{{name}}" missing label',
      unknownKeys: 'accessibilityActions: action "{{name}}" contains unrecognised keys',
      unhandledAction:
        'accessibilityActions: action "{{name}}" has no case in onAccessibilityAction; handle it or remove it',
    },
  },
  create(context) {
    /** Checks one action and returns its name when it is a known string. */
    function checkAction(node: JSX.JSXOpeningElement, action: JSX.Node): string | undefined {
      const inner = unwrap(action);
      // An action built at runtime (a variable, a call, a spread) can't be checked.
      if (inner.type !== 'ObjectExpression') return undefined;
      const { entries, isComplete } = objectEntries(inner);
      const nameEntry = entries.find((entry) => entry.key === 'name');
      const nameValue = nameEntry?.value;
      const name = nameValue?.known === true ? String(nameValue.value) : undefined;
      if (nameEntry === undefined) {
        if (isComplete) context.report({ node, messageId: 'missingName' });
      } else if (
        name !== undefined &&
        !STANDARD_ACTIONS.includes(name) &&
        isComplete &&
        !entries.some((entry) => entry.key === 'label')
      ) {
        context.report({ node, messageId: 'missingLabel', data: { name } });
      }
      if (entries.some((entry) => entry.key !== 'name' && entry.key !== 'label')) {
        context.report({ node, messageId: 'unknownKeys', data: { name: name ?? 'undefined' } });
      }
      return name;
    }

    return {
      JSXOpeningElement(node) {
        const { attributes } = node;
        const actionsProp = getProp(attributes, 'accessibilityActions');
        const handlerProp = getProp(attributes, 'onAccessibilityAction');

        if (actionsProp === undefined || handlerProp === undefined) {
          if (actionsProp !== undefined) {
            context.report({ node, messageId: 'handlerNotFunction' });
          } else if (handlerProp !== undefined) {
            context.report({ node, messageId: 'actionsMissing' });
          }
          return;
        }

        const handler = attributeExpression(handlerProp);
        if (!isDynamicReference(handler) && !isFunctionNode(handler)) {
          // `<View onAccessibilityAction />` is `true`; a literal, array or object is not a function.
          const isKnown = handler === undefined || staticValue(handler).known;
          if (isKnown) context.report({ node, messageId: 'handlerNotFunction' });
        }

        const actions = attributeExpression(actionsProp);
        if (actions === undefined || isDynamicReference(actions)) return;
        const list = unwrap(actions);
        if (list.type !== 'ArrayExpression') {
          if (staticValue(list).known) context.report({ node, messageId: 'notArray' });
          return;
        }
        if (list.elements.length === 0) {
          context.report({ node, messageId: 'emptyArray' });
          return;
        }
        const names: string[] = [];
        for (const element of list.elements) {
          // Skip holes and spreads such as `...(canUndo ? [{ name: 'undo' }] : [])`.
          if (element === null || element.type === 'SpreadElement') continue;
          const name = checkAction(node, element);
          if (name !== undefined) names.push(name);
        }

        const handled = handledActions(handler);
        if (handled === undefined) return;
        for (const name of new Set(names)) {
          if (!handled.has(name)) context.report({ node, messageId: 'unhandledAction', data: { name } });
        }
      },
    };
  },
});
