import type { JsxAttributeItem } from './jsx';
import { getProp } from './jsx';
import { attributeValue, looseBoolean } from './static-value';

function knownString(attributes: readonly JsxAttributeItem[], name: string): string | undefined {
  const prop = getProp(attributes, name);
  if (prop === undefined) return undefined;
  const value = attributeValue(prop);
  return value.known && typeof value.value === 'string' ? value.value : undefined;
}

/**
 * True when the element is hidden from screen readers on BOTH iOS and Android:
 * `aria-hidden={true}`, or `accessibilityElementsHidden` (iOS) together with
 * `importantForAccessibility="no-hide-descendants"` or `"no"` (Android).
 * Hiding on one platform only is usually a bug, so it doesn't count.
 */
export function isHiddenFromAssistiveTech(attributes: readonly JsxAttributeItem[]): boolean {
  if (looseBoolean(getProp(attributes, 'aria-hidden')) === true) return true;
  const hiddenOnIos = looseBoolean(getProp(attributes, 'accessibilityElementsHidden')) === true;
  const important = knownString(attributes, 'importantForAccessibility');
  const hiddenOnAndroid = important === 'no-hide-descendants' || important === 'no';
  return hiddenOnIos && hiddenOnAndroid;
}
