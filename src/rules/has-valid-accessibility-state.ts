import { createRule, optionsSchema } from '../util/create-rule';
import { getProp } from '../util/jsx';
import { attributeExpression, objectEntries, unwrap } from '../util/static-value';

const VALID_KEYS = ['disabled', 'selected', 'checked', 'busy', 'expanded'];

export default createRule('has-valid-accessibility-state', {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce that `accessibilityState` is an object with known keys: `disabled`, `selected`, `busy` and `expanded` take booleans, `checked` takes a boolean or "mixed".',
    },
    schema: optionsSchema({}, { allowUnknown: true }),
    messages: {
      notObject: 'accessibilityState must be an object',
      invalidKey: 'accessibilityState object: "{{key}}" is not a valid key',
      checkedValue: `accessibilityState object: "checked" value is not either a boolean or 'mixed'`,
      notBoolean: 'accessibilityState object: "{{key}}" value is not a boolean',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const prop = getProp(node.attributes, 'accessibilityState');
        if (prop === undefined) return;
        const expression = attributeExpression(prop);
        if (expression === undefined) {
          context.report({ node, messageId: 'notObject' });
          return;
        }
        const value = unwrap(expression);
        if (value.type === 'Literal' || value.type === 'ArrayExpression') {
          context.report({ node, messageId: 'notObject' });
          return;
        }
        if (value.type !== 'ObjectExpression') return;

        for (const entry of objectEntries(value).entries) {
          if (!VALID_KEYS.includes(entry.key)) {
            context.report({ node, messageId: 'invalidKey', data: { key: entry.key } });
            continue;
          }
          // Only literal values are checked; `{ disabled: isBusy }` is left alone.
          if (unwrap(entry.valueNode).type !== 'Literal' || !entry.value.known) continue;
          const state = entry.value.value;
          if (entry.key === 'checked') {
            if (typeof state !== 'boolean' && state !== 'mixed') {
              context.report({ node, messageId: 'checkedValue' });
            }
          } else if (typeof state !== 'boolean') {
            context.report({ node, messageId: 'notBoolean', data: { key: entry.key } });
          }
        }
      },
    };
  },
});
