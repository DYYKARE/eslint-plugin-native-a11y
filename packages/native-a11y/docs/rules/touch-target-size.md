# `touch-target-size`

Pressable targets are at least 24×24 points, counting `hitSlop`.

## Why

Small targets are hard to hit with limited dexterity. WCAG 2.2 asks for 24×24; Apple recommends 44 and Google 48. Tests don't compute layout, so only sizes set as numbers in `style` (`width`, `height`, `minWidth`, `minHeight`) are checked.

**WCAG:** [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)

## Examples

Reported:

```jsx
<Pressable onPress={close} role="button" accessibilityLabel="Close" style={{ width: 16, height: 16 }} />
```

Accepted:

```jsx
<Pressable onPress={close} role="button" accessibilityLabel="Close" style={{ width: 16, height: 16 }} hitSlop={14} />
```

## Options

`minimum` (number, default `24`):

```ts
expect(screen.root).toBeAccessible({ rules: { 'touch-target-size': ['error', { minimum: 44 }] } });
```
