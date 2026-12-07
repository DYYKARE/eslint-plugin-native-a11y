import { isSwitch } from '../element';
import { accessibleName } from '../name';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'switch-has-name',
  wcag: ['4.1.2'],
  description: 'Switches have an accessible name, so screen readers can say what the switch turns on or off.',
  fix: 'Add accessibilityLabel or aria-label to the Switch, or point aria-labelledby at its label.',
  check(element, { root }) {
    if (!isSwitch(element) || accessibleName(element, root) !== '') return null;
    return `${describeElement(element)} is a switch but has no accessible name, so screen readers announce only "switch" with no name`;
  },
};

export default rule;
