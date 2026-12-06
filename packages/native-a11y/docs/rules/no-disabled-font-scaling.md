# `no-disabled-font-scaling`

Text can grow to 200% with the system text size.

## Why

`allowFontScaling={false}` ignores the size people chose, and a `maxFontSizeMultiplier` below 2 caps it under WCAG's 200%. Because this runs on the rendered tree, it also catches caps hidden inside your own `Text` component.

For fixed-size UI such as tab bars, iOS offers the Large Content Viewer instead. If you keep a cap on purpose, turn the rule off for that test.

**WCAG:** [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text)

## Examples

Reported:

```jsx
<Text allowFontScaling={false}>Total</Text>
<Text maxFontSizeMultiplier={1.3}>Total</Text>
```

Accepted:

```jsx
<Text>Total</Text>
<Text maxFontSizeMultiplier={2}>Total</Text>
```

## Options

`minimumMultiplier` (number, default `2`).
