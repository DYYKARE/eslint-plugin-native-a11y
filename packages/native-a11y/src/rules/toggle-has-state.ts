import { checkedState, isSwitch, roleOf } from '../element';
import { TOGGLE_ROLES } from '../roles';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'toggle-has-state',
  wcag: ['4.1.2'],
  description: 'Checkboxes, switches, radios and toggle buttons say whether they are on.',
  fix: 'Set accessibilityState={{ checked }} or aria-checked (true, false or "mixed").',
  check(element) {
    const role = roleOf(element);
    // React Native's own Switch reports its value natively.
    if (role === undefined || !TOGGLE_ROLES.includes(role) || isSwitch(element)) return null;
    const checked = checkedState(element);
    if (typeof checked === 'boolean' || checked === 'mixed') return null;
    return `${describeElement(element)} has the role "${role}" but no checked state, so screen readers can't say whether it is on.`;
  },
};

export default rule;
