# `pressable-has-role`

Everything people press has a role, so screen readers say "button" or "link".

## Why

`Pressable` and the `Touchable*` components add no role by themselves. Without one, a screen reader reads the label but not that it can be pressed.

**WCAG:** [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)

## Examples

Reported:

```jsx
<Pressable onPress={save}><Text>Save</Text></Pressable>
<Text onPress={openTerms}>Terms</Text>
```

Accepted:

```jsx
<Pressable onPress={save} accessibilityRole="button"><Text>Save</Text></Pressable>
<Text onPress={openTerms} role="link">Terms</Text>
```

## Options

None.
