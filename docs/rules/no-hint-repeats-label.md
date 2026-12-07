# `native-a11y/no-hint-repeats-label`

Disallows an `accessibilityHint` that repeats `accessibilityLabel` or `aria-label`.

**Configs:** `recommended`, `strict`

## Why

Screen readers read the label, then the hint. When the hint repeats the label, people hear the same word twice ("Save. Save.") and still don't know what the control does. A hint should say what happens: "Saves your changes".

The rule reports a hint that is the same string as the label, ignoring case, extra spaces and a final full stop, or the same expression (`accessibilityLabel={item.title} accessibilityHint={item.title}`). A hint that only starts with the label ("Save and close") is not reported.

**WCAG:** [2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels) (Level AA)

## Examples

Incorrect:

```jsx
<Pressable accessibilityLabel="Save" accessibilityHint="Save" />
<Pressable aria-label="Delete" accessibilityHint="delete." />
<Pressable accessibilityLabel={item.title} accessibilityHint={item.title} />
```

Correct:

```jsx
<Pressable accessibilityLabel="Save" accessibilityHint="Saves your changes" />
<Pressable accessibilityLabel="Save" />
<Pressable accessibilityLabel={t('save')} accessibilityHint={t('save.hint')} />
```

## Options

None.

## Compared with eslint-plugin-react-native-a11y

New rule.
