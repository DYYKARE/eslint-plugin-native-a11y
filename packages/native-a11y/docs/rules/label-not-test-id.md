# `label-not-test-id`

The label screen readers read aloud is not a copy of `testID`.

## Why

When `testID` is reused as the label, people hear "login_button".

**WCAG:** [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels)

## Examples

Reported:

```jsx
<Pressable testID="login_button" accessibilityLabel="login_button" />
```

Accepted:

```jsx
<Pressable testID="login_button" accessibilityLabel="Log in" />
```

## Options

None.
