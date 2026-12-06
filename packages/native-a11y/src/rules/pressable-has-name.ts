import { isInteractive, roleOf } from '../element';
import { accessibleName } from '../name';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'pressable-has-name',
  wcag: ['4.1.2'],
  description: 'Everything people press has an accessible name, from a label or the text inside it.',
  fix: 'Add accessibilityLabel or aria-label, or put text inside it.',
  check(element, { root }) {
    if (!isInteractive(element) || accessibleName(element, root) !== '') return null;
    return `${describeElement(element)} can be pressed but has no accessible name, so screen readers say only "${roleOf(element) ?? 'button'}".`;
  },
};

export default rule;
