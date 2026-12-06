# `native-a11y/no-disabled-font-scaling`

Disallows turning off system text sizes (`allowFontScaling={false}`) and capping them below 200% with `maxFontSizeMultiplier`.

**Configs:** `recommended` (warn), `strict` (error)

## Why

People with low vision raise the text size in system settings. `allowFontScaling={false}` ignores that choice. A low `maxFontSizeMultiplier` (such as 1.2) has nearly the same effect. WCAG asks that text can be resized to 200%.

Fix the layout so it survives large text (wrap, scroll, let rows grow) instead of locking the size. Set `maxFontSizeMultiplier` to 0 or leave it out to have no limit.

Only literal values are checked.

### Fixed-size UI

Tab bars, badges and avatar initials are often capped on purpose. On iOS, Apple's pattern for these is the Large Content Viewer (`accessibilityShowsLargeContentViewer` and `accessibilityLargeContentTitle`), which shows a magnified copy on long press instead of growing the text. Android has no equivalent, so the cap still limits text there. If you keep a cap, disable the rule on that line and say why:

```jsx
{/* eslint-disable-next-line native-a11y/no-disabled-font-scaling -- tab labels use the Large Content Viewer on iOS */}
<Text maxFontSizeMultiplier={1.3}>{tab.label}</Text>
```

This is why the rule is a warning in `recommended`.

**WCAG:** [1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text) (Level AA)

## Examples

Incorrect:

```jsx
<Text allowFontScaling={false}>Total</Text>
<TextInput allowFontScaling={false} />
<Text maxFontSizeMultiplier={1.2}>Total</Text>
```

Correct:

```jsx
<Text>Total</Text>
<Text maxFontSizeMultiplier={2}>Total</Text>
<Text maxFontSizeMultiplier={0}>Total</Text>
```

## Options

`minimumMultiplier` (number, default `2`): the lowest `maxFontSizeMultiplier` allowed.

```js
'native-a11y/no-disabled-font-scaling': ['warn', { minimumMultiplier: 1.5 }]
```

## Compared with eslint-plugin-react-native-a11y

New rule.
