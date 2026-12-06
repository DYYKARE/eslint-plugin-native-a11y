import { roleOf } from '../element';
import { ownLabel } from '../name';
import { IMAGE_ROLES, IMAGE_TYPES } from '../roles';
import type { AuditRule } from '../rule';
import { describeElement } from '../rule';

const rule: AuditRule = {
  id: 'image-has-name',
  wcag: ['1.1.1'],
  description: 'Images that screen readers stop on have a text alternative.',
  fix: 'Add alt or accessibilityLabel describing the image, or accessible={false} if it is decorative.',
  check(element) {
    const role = roleOf(element);
    const isImageRole = role !== undefined && IMAGE_ROLES.includes(role);
    const isFocusableImage = IMAGE_TYPES.includes(element.type) && element.props.accessible === true;
    if (!isImageRole && !isFocusableImage) return null;
    if (ownLabel(element) !== undefined) return null;
    return `${describeElement(element)} is an image screen readers stop on, but it has no text alternative.`;
  },
};

export default rule;
