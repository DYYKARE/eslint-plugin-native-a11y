# `no-nested-interactive`

Nothing pressable sits inside an element that screen readers treat as one item.

## Why

An element with `accessible={true}`, including every `Pressable` and `Touchable*`, becomes a single stop for VoiceOver. A button inside it can't be reached. The classic case is a pressable card with a favourite button inside.

Text links inside `Text` are fine. A group that offers the inner control through `accessibilityActions` is fine too: VoiceOver lists the action in its actions rotor.

**WCAG:** [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard), [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)

## Examples

Reported:

```jsx
<Pressable onPress={openListing} role="button" accessibilityLabel="Boer goat, ₹9,000">
  <Pressable onPress={toggleFavorite} role="button" accessibilityLabel="Save to favourites" />
</Pressable>
```

Accepted:

```jsx
<Pressable
  onPress={openListing}
  role="button"
  accessibilityLabel="Boer goat, ₹9,000"
  accessibilityActions={[{ name: 'favorite', label: 'Save to favourites' }]}
  onAccessibilityAction={(e) => e.nativeEvent.actionName === 'favorite' && toggleFavorite()}
>
  <Pressable onPress={toggleFavorite} role="button" accessibilityLabel="Save to favourites" />
</Pressable>
```

## Options

None.

## With the lint plugin

[`native-a11y/no-nested-touchables`](../../../../docs/rules/no-nested-touchables.md) only sees an explicit `accessible={true}` in one file. This rule sees the rendered tree, so it also catches `Pressable` cards and nesting across components.
