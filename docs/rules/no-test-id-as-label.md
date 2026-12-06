# `native-a11y/no-test-id-as-label`

Disallows reusing `testID` as `accessibilityLabel` or `aria-label`.

**Configs:** `recommended`, `strict`

## Why

`testID` is for tests; the label is read aloud to people. When one is copied into the other, screen reader users hear an identifier such as "login_button", or the tests break when the copy is improved.

The rule reports a label that is the same string as `testID`, or the same expression (`testID={ids.save} accessibilityLabel={ids.save}`).

**WCAG:** [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels) (Level AA)

## Examples

Incorrect:

```jsx
<Pressable testID="login_button" accessibilityLabel="login_button" />
<Pressable testID={ids.save} accessibilityLabel={ids.save} />
```

Correct:

```jsx
<Pressable testID="login-button" accessibilityLabel="Log in" />
<Pressable testID={ids.save} accessibilityLabel={t('save')} />
```

## Options

None.

## Compared with eslint-plugin-react-native-a11y

New rule.
