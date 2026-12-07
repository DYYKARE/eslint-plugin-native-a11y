# switch-has-name

Switches have an accessible name: a label that says what the switch turns on or off.

## Why

A switch with no name is announced as just "switch, off". This rule checks the rendered tree, so it sees through your own components: a design-system `<Toggle label="Wi-Fi" />` that forgets to pass its label to the `Switch` is caught here, where lint can't see inside it.

The name is worked out the way VoiceOver and TalkBack do it: `aria-labelledby` / `accessibilityLabelledBy` (by `nativeID`), then `aria-label` / `accessibilityLabel`. Hidden elements don't count.

WCAG: [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)

## Examples

Reported:

```jsx
<Switch value={wifi} onValueChange={setWifi} />
```

Accepted:

```jsx
<Switch value={wifi} onValueChange={setWifi} accessibilityLabel="Wi-Fi" />
```

## Options

None.

## With the lint plugin

[`native-a11y/has-accessible-name`](../../../../docs/rules/has-accessible-name.md) catches the same bug in the source, where it can.
