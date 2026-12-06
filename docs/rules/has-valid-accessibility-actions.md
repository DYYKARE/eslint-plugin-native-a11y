# `native-a11y/has-valid-accessibility-actions`

Checks custom accessibility actions: `accessibilityActions` must be a non-empty array of `{ name, label }` objects, handled by an `onAccessibilityAction` function.

**Configs:** `recommended`, `strict`, `basic`, `ios`, `android`, `all`

## Why

Accessibility actions give screen reader users a way to do what others do with gestures (swipe to delete, long press). Actions other than the standard ones (`activate`, `increment`, `decrement`, `longpress`, `magicTap`, `escape`) need a `label` to be announced.

**WCAG:** [2.5.1 Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures) (Level A), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)

## Examples

Incorrect:

```jsx
<View accessibilityActions={[{ name: 'delete' }]} onAccessibilityAction={onAction} />
<View accessibilityActions={[]} onAccessibilityAction={onAction} />
<View accessibilityActions={[{ name: 'activate' }]} />
```

Correct:

```jsx
<View
  accessibilityActions={[{ name: 'delete', label: 'Delete message' }]}
  onAccessibilityAction={onAction}
/>
<View
  accessibilityActions={[
    ...(index > 0 ? [{ name: 'decrement' }] : []),
    { name: 'activate' },
  ]}
  onAccessibilityAction={onAction}
/>
```

## Options

None.

## Compared with eslint-plugin-react-native-a11y

- No longer crashes ESLint on actions built with conditional spreads ([eslint-plugin-react-native-a11y#169](https://github.com/FormidableLabs/eslint-plugin-react-native-a11y/pull/169)).
- Actions it can't see (variables, spreads) are skipped instead of guessed at.
