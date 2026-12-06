# `native-a11y/has-valid-accessibility-ignores-invert-colors`

Requires images to set `accessibilityIgnoresInvertColors` (on the image or an ancestor), so photos keep their colors when iOS Smart Invert is on.

**Configs:** `strict`, `ios`, `all`

## Why

Smart Invert flips the colors of the interface for people sensitive to bright screens. Photos and videos should not be inverted. The prop must be a boolean.

In a file that imports `Image` from somewhere other than `react-native` (for example `expo-image`), the rule does nothing unless you list components with `invertableComponents`. It is off in `recommended` because it reports every image.

**WCAG:** No direct WCAG criterion; this is an iOS platform convention.

## Examples

Incorrect:

```jsx
import { Image } from 'react-native';

<Image source={photo} />
<Image source={photo} accessibilityIgnoresInvertColors="true" />
```

Correct:

```jsx
import { Image } from 'react-native';

<Image source={photo} accessibilityIgnoresInvertColors />
<View accessibilityIgnoresInvertColors>
  <Image source={photo} />
</View>
```

## Options

`invertableComponents` (string[]): more components to check, for example `FastImage` or `expo-image`'s `Image`.

```js
'native-a11y/has-valid-accessibility-ignores-invert-colors': ['error', { invertableComponents: ['FastImage'] }]
```

## Compared with eslint-plugin-react-native-a11y

- Reads imports from the syntax tree instead of a regular expression, so double quotes, multi-line imports and aliases (`Image as RNImage`) all work.
