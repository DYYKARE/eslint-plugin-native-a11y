# `native-a11y/has-valid-important-for-accessibility`

Checks that `importantForAccessibility` (Android) is `auto`, `yes`, `no` or `no-hide-descendants`.

**Configs:** `recommended`, `strict`, `android`, `all`

## Why

An invalid value is ignored, so content you meant to hide is announced, or the reverse.

**WCAG:** [1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships) (Level A)

## Examples

Incorrect:

```jsx
<View importantForAccessibility="hidden" />
```

Correct:

```jsx
<View importantForAccessibility="no-hide-descendants" />
```

## Options

None.
