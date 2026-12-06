import { hasValue, roleOf } from '../element';
import { ADJUSTABLE_ROLES } from '../roles';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'adjustable-has-value',
  wcag: ['4.1.2'],
  description: 'Sliders, progress bars and other adjustable controls say their current value.',
  fix: 'Set accessibilityValue={{ min, max, now }} (or { text }), or aria-valuenow / aria-valuetext.',
  check(element) {
    const role = roleOf(element);
    if (role === undefined || !ADJUSTABLE_ROLES.includes(role) || hasValue(element)) return null;
    // Native sliders that receive a numeric `value` report it themselves.
    if (typeof element.props.value === 'number') return null;
    return `${describeElement(element)} has the role "${role}" but no value, so screen readers can't say where it is set.`;
  },
};

export default rule;
