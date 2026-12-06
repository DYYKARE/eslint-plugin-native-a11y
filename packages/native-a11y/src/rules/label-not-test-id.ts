import { ownLabel } from '../name';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'label-not-test-id',
  wcag: ['2.4.6'],
  description: 'The label screen readers read aloud is not a copy of testID.',
  fix: 'Write the label for people ("Log in"), and keep testID for tests.',
  check(element) {
    const { testID } = element.props;
    if (typeof testID !== 'string' || testID.trim() === '') return null;
    const label = ownLabel(element);
    if (label === undefined || label !== testID.trim()) return null;
    return `${describeElement(element)} uses its testID as the label, so screen readers say "${label}".`;
  },
};

export default rule;
