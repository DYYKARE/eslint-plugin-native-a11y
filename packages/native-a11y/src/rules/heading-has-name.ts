import { roleOf } from '../element';
import { accessibleName } from '../name';
import { HEADING_ROLES } from '../roles';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'heading-has-name',
  wcag: ['2.4.6'],
  description: 'Headings have text, so screen reader users can jump between sections.',
  fix: 'Put the heading text inside it, or add accessibilityLabel.',
  check(element, { root }) {
    const role = roleOf(element);
    if (role === undefined || !HEADING_ROLES.includes(role) || accessibleName(element, root) !== '') return null;
    return `${describeElement(element)} is a heading with no text.`;
  },
};

export default rule;
