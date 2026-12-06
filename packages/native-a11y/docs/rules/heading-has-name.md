# `heading-has-name`

Headings have text.

## Why

Screen reader users jump from heading to heading. An empty heading is a stop with nothing to read.

**WCAG:** [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels)

## Examples

Reported:

```jsx
<Text accessibilityRole="header">{title}</Text>  {/* title is "" */}
```

Accepted:

```jsx
<Text accessibilityRole="header">Settings</Text>
```

## Options

None.
