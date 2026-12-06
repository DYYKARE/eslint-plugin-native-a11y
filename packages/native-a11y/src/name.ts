import type { HostElement } from './tree';
import { allElements, isHidden } from './tree';

function nonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.replace(/\s+/g, ' ').trim();
  return trimmed === '' ? undefined : trimmed;
}

/** The element's own label prop: `aria-label`, `accessibilityLabel`, or an image's `alt`. */
export function ownLabel(element: HostElement): string | undefined {
  const { props } = element;
  return nonEmptyString(props['aria-label']) ?? nonEmptyString(props.accessibilityLabel) ?? nonEmptyString(props.alt);
}

/** The ids in `aria-labelledby` / `accessibilityLabelledBy` (a string or a list). */
function labelledByIds(element: HostElement): string[] {
  const ids: string[] = [];
  for (const value of [element.props['aria-labelledby'], element.props.accessibilityLabelledBy]) {
    if (typeof value === 'string') ids.push(...value.split(/\s+/).filter((id) => id !== ''));
    else if (Array.isArray(value)) ids.push(...value.filter((id): id is string => typeof id === 'string'));
  }
  return ids;
}

/** The text a screen reader collects from inside an element: text and labelled children. */
export function contentText(element: HostElement): string {
  const parts: string[] = [];
  const visit = (node: HostElement): void => {
    for (const child of node.children) {
      if (typeof child === 'string') {
        parts.push(child);
        continue;
      }
      if (isHidden(child)) continue;
      const label = ownLabel(child);
      if (label !== undefined) parts.push(label);
      else visit(child);
    }
  };
  visit(element);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * The name VoiceOver and TalkBack read for an element:
 * 1. the text of the elements its `aria-labelledby` / `accessibilityLabelledBy` points to (by `nativeID`),
 * 2. its `aria-label`, `accessibilityLabel` or `alt`,
 * 3. the text and labelled elements inside it.
 */
export function accessibleName(element: HostElement, root: HostElement): string {
  const ids = labelledByIds(element);
  if (ids.length > 0) {
    const targets = allElements(root).filter((candidate) => ids.includes(String(candidate.props.nativeID)));
    const text = targets.map((target) => ownLabel(target) ?? contentText(target)).join(' ').trim();
    if (text !== '') return text;
  }
  return ownLabel(element) ?? contentText(element);
}
