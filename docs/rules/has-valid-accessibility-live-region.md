# `native-a11y/has-valid-accessibility-live-region`

Checks that `accessibilityLiveRegion` (Android) is `none`, `polite` or `assertive`.

**Configs:** `recommended`, `strict`, `android`, `all`

## Why

Live regions make TalkBack announce content that changes. An invalid value turns the announcement off. For a cross-platform equivalent, see `aria-live` (checked by [has-valid-aria-props](has-valid-aria-props.md)); iOS has no live regions, so announce changes with `AccessibilityInfo.announceForAccessibility` there.

**WCAG:** [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages) (Level AA)

## Examples

Incorrect:

```jsx
<Text accessibilityLiveRegion="loud">{status}</Text>
```

Correct:

```jsx
<Text accessibilityLiveRegion="polite">{status}</Text>
```

## Options

None.
