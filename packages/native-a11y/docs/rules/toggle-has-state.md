# `toggle-has-state`

Checkboxes, switches, radios and toggle buttons say whether they are on.

## Why

A custom checkbox built from `Pressable` must expose its state, or screen readers can't say whether it is checked. React Native's own `Switch` reports its state natively and isn't checked.

**WCAG:** [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)

## Examples

Reported:

```jsx
<Pressable role="checkbox" onPress={toggle}><Text>Pregnant only</Text></Pressable>
```

Accepted:

```jsx
<Pressable role="checkbox" aria-checked={isOn} onPress={toggle}><Text>Pregnant only</Text></Pressable>
```

## Options

None.
