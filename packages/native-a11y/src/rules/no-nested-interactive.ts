import { isInteractive } from '../element';
import { TEXT_TYPES } from '../roles';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';
import { visibleDescendants } from '../tree';

const rule: AuditRule = {
  id: 'no-nested-interactive',
  wcag: ['2.1.1', '4.1.2'],
  description: 'Nothing pressable sits inside an element that screen readers treat as one item.',
  fix: 'Move the inner control out of the group, or offer it as an accessibilityActions entry on the group (with onAccessibilityAction).',
  check(element) {
    if (element.props.accessible !== true) return null;
    // The group offers its inner controls as custom actions (VoiceOver's actions rotor).
    const actions = element.props.accessibilityActions;
    if (Array.isArray(actions) && actions.length > 0) return null;
    const isText = TEXT_TYPES.includes(element.type);
    const inner = visibleDescendants(element).find(
      // Pressable text inside text is an inline link, which screen readers handle.
      (descendant) => isInteractive(descendant) && !(isText && TEXT_TYPES.includes(descendant.type)),
    );
    if (inner === undefined) return null;
    return `${describeElement(element)} is one item for screen readers, so ${describeElement(inner)} inside it can't be reached on its own.`;
  },
};

export default rule;
