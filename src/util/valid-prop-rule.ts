import type { Rule } from 'eslint';
import { createRule, optionsSchema } from './create-rule';
import { attributeName } from './jsx';
import { attributeExpression, attributeValue, isDynamicReference } from './static-value';

export interface ValidPropRuleSpec {
  readonly name: string;
  readonly description: string;
  /** Each prop to check, with its accepted values and the message for anything else. */
  readonly props: readonly {
    readonly prop: string;
    readonly values: readonly string[];
    readonly message: string;
  }[];
  readonly deprecated?: boolean;
}

function isValid(value: unknown, accepted: readonly string[]): boolean {
  if (Array.isArray(value)) return value.every((item) => isValid(item, accepted));
  return typeof value === 'string' && accepted.includes(value);
}

/**
 * A rule that checks a prop against a fixed list of values. Like the old plugin, it
 * reports on the JSXAttribute, checks every item of an array value, and skips values
 * it can't know (identifiers, calls, conditions).
 */
export function createValidPropRule(spec: ValidPropRuleSpec): Rule.RuleModule {
  const messages: Record<string, string> = {};
  spec.props.forEach((entry, index) => {
    messages[`invalid${index}`] = entry.message;
  });

  return createRule(spec.name, {
    meta: {
      type: 'problem',
      docs: { description: spec.description },
      schema: optionsSchema({}, { allowUnknown: true }),
      messages,
      ...(spec.deprecated === true ? { deprecated: true } : {}),
    },
    create(context) {
      return {
        JSXAttribute(node) {
          const name = attributeName(node);
          const index = spec.props.findIndex((entry) => entry.prop === name);
          const entry = spec.props[index];
          if (entry === undefined) return;
          if (isDynamicReference(attributeExpression(node))) return;
          const value = attributeValue(node);
          if (!value.known || value.value === null || value.value === undefined) return;
          if (!isValid(value.value, entry.values)) {
            context.report({ node, messageId: `invalid${index}` });
          }
        },
      };
    },
  });
}
