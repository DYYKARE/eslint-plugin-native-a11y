# `image-has-name`

Images that screen readers stop on have a text alternative.

## Why

React Native images are skipped by screen readers unless they are `accessible` or have an image role. Once they are focusable, they need `alt` or `accessibilityLabel`. Decorative images should stay non-accessible.

**WCAG:** [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content)

## Examples

Reported:

```jsx
<Image source={photo} accessible />
```

Accepted:

```jsx
<Image source={photo} accessible alt="A brown Boer goat" />
<Image source={pattern} />  {/* decorative: not accessible */}
```

## Options

None.
