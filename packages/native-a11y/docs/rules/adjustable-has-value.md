# `adjustable-has-value`

Sliders, progress bars and other adjustable controls say their current value.

## Why

A value-less slider is announced without its position. Native sliders that receive a numeric `value` report it themselves and aren't checked.

**WCAG:** [4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value)

## Examples

Reported:

```jsx
<View role="slider" />
```

Accepted:

```jsx
<View role="slider" accessibilityValue={{ min: 0, max: 100, now: 40 }} />
<View role="progressbar" aria-valuetext="Step 2 of 3" />
```

## Options

None.
