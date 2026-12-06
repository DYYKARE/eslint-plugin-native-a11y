import { isInteractive, roleOf } from '../element';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'pressable-has-role',
  wcag: ['4.1.2'],
  description: 'Everything people press has a role, so screen readers say what it is ("button", "link").',
  fix: 'Add accessibilityRole="button" (or role="button"); use "link" for navigation.',
  check(element) {
    if (!isInteractive(element) || roleOf(element) !== undefined) return null;
    return `${describeElement(element)} can be pressed but has no role, so screen readers don't say it's a button or a link.`;
  },
};

export default rule;
