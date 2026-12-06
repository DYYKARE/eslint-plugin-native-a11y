import type * as JSX from 'estree-jsx';

export type JsxAttributeItem = JSX.JSXAttribute | JSX.JSXSpreadAttribute;
export type JsxTagName = JSX.JSXIdentifier | JSX.JSXMemberExpression | JSX.JSXNamespacedName;

/** `View`, `Animated.View` or `svg:path`. */
export function jsxName(name: JsxTagName): string {
  switch (name.type) {
    case 'JSXIdentifier':
      return name.name;
    case 'JSXNamespacedName':
      return `${name.namespace.name}:${name.name.name}`;
    case 'JSXMemberExpression':
      return `${jsxName(name.object)}.${name.property.name}`;
    default: {
      const never: never = name;
      throw new Error(`Unhandled JSX name ${String(never)}`);
    }
  }
}

export function elementName(node: JSX.JSXOpeningElement): string {
  return jsxName(node.name);
}

export function attributeName(attribute: JSX.JSXAttribute): string {
  return attribute.name.type === 'JSXIdentifier'
    ? attribute.name.name
    : `${attribute.name.namespace.name}:${attribute.name.name.name}`;
}

/** The attribute with this name. When it is repeated, the last one wins, as in JSX. */
export function getProp(
  attributes: readonly JsxAttributeItem[],
  name: string,
): JSX.JSXAttribute | undefined {
  let found: JSX.JSXAttribute | undefined;
  for (const attribute of attributes) {
    if (attribute.type === 'JSXAttribute' && attributeName(attribute) === name) {
      found = attribute;
    }
  }
  return found;
}

export function hasProp(attributes: readonly JsxAttributeItem[], name: string): boolean {
  return getProp(attributes, name) !== undefined;
}

export function hasAnyProp(
  attributes: readonly JsxAttributeItem[],
  names: readonly string[],
): boolean {
  return names.some((name) => hasProp(attributes, name));
}

export function hasEveryProp(
  attributes: readonly JsxAttributeItem[],
  names: readonly string[],
): boolean {
  return names.every((name) => hasProp(attributes, name));
}

export function hasSpreadProps(attributes: readonly JsxAttributeItem[]): boolean {
  return attributes.some((attribute) => attribute.type === 'JSXSpreadAttribute');
}

export function isJsxElement(node: { readonly type: string }): node is JSX.JSXElement {
  return node.type === 'JSXElement';
}

export function isJsxOpeningElement(node: { readonly type: string }): node is JSX.JSXOpeningElement {
  return node.type === 'JSXOpeningElement';
}
