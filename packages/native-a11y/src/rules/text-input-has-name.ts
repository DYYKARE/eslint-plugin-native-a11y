import { isTextInput } from '../element';
import { accessibleName } from '../name';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'text-input-has-name',
  wcag: ['3.3.2', '4.1.2'],
  description: 'Text inputs have an accessible name of their own, not just a placeholder.',
  fix: 'Add accessibilityLabel or aria-label (the visible label\'s text), or aria-labelledby pointing to it.',
  check(element, { root }) {
    if (!isTextInput(element)) return null;
    // A text input's children are its value, not its name.
    const named = { ...element, children: [] };
    if (accessibleName(named, root) !== '') return null;
    const { placeholder } = element.props;
    return typeof placeholder === 'string' && placeholder.trim() !== ''
      ? `${describeElement(element)} is named only by its placeholder ("${placeholder.trim()}"), which disappears once people type.`
      : `${describeElement(element)} has no accessible name, so screen readers can't say what to type.`;
  },
};

export default rule;
