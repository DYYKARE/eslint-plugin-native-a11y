# `text-input-has-name`

Text inputs have a name of their own, not just a placeholder.

## Why

A placeholder disappears once people type, so the field loses its name. Use the visible label's text as `accessibilityLabel`, or point `aria-labelledby` at it.

**WCAG:** [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)

## Examples

Reported:

```jsx
<TextInput placeholder="Search" />
```

Accepted:

```jsx
<TextInput placeholder="Search" accessibilityLabel="Search listings" />

<Text nativeID="email-label">Email</Text>
<TextInput aria-labelledby="email-label" />
```

## Options

None.
