# `pressable-has-name`

Everything people press has an accessible name: a label, or text inside it.

## Why

A control with no name is announced as just "button". This rule checks the **rendered** tree, so it sees through your own components: a design-system `<IconButton icon="close" />` that forgets to pass its label is caught here, where lint can't see inside it.

The name is worked out the way VoiceOver and TalkBack do it: `aria-labelledby` / `accessibilityLabelledBy` (by `nativeID`), then `aria-label` / `accessibilityLabel`, then the text and labelled images inside. Hidden elements don't count.

**WCAG:** [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)

## Examples

Reported:

```jsx
<Pressable onPress={close} role="button">
  <CloseIcon />
</Pressable>
```

Accepted:

```jsx
<Pressable onPress={close} role="button" accessibilityLabel="Close">
  <CloseIcon />
</Pressable>
```

## Options

None.

## With the lint plugin

[`native-a11y/has-accessible-name`](../../../../docs/rules/has-accessible-name.md) catches the same bug in the source, where it can.
