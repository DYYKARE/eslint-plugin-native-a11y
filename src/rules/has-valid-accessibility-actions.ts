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
    },
  },
  create(context) {
    function checkAction(node: JSX.JSXOpeningElement, action: JSX.Node): void {
      const inner = unwrap(action);
      // An action built at runtime (a variable, a call, a spread) can't be checked.
      if (inner.type !== 'ObjectExpression') return;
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
        for (const element of list.elements) {
          // Skip holes and spreads such as `...(canUndo ? [{ name: 'undo' }] : [])`.
          if (element === null || element.type === 'SpreadElement') continue;
          checkAction(node, element);
        }
      },
    };
  },
});
