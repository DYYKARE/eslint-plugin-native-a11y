# `native-a11y/has-valid-accessibility-component-type`

**Deprecated.** Checks the value of `accessibilityComponentType`, a prop React Native removed years ago.

**Configs:** `strict`, `basic`, `ios`, `android`, `all`

## Why

Kept so configs written for eslint-plugin-react-native-a11y keep working. Migrate to `accessibilityRole` (or `role` and the `aria-*` props) and turn this rule off.

**WCAG:** Not applicable.

## Examples

Incorrect:

```jsx
<View accessibilityComponentType="nonsense" />
```

Correct:

```jsx
<View accessibilityRole="button" />
```

## Options

None.
