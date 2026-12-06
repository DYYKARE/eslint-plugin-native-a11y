/**
 * Role lists, copied from eslint-plugin-native-a11y's src/util/components.ts so the two
 * packages agree. tests/roles-sync.test.ts at the repo root fails if they drift.
 */

/** Roles that make an element something people act on. */
export const INTERACTIVE_ROLES: readonly string[] = [
  'button',
  'link',
  'imagebutton',
  'togglebutton',
  'checkbox',
  'radio',
  'switch',
  'tab',
  'menuitem',
  'combobox',
  'dropdownlist',
  'adjustable',
  'slider',
  'spinbutton',
  'searchbox',
  'keyboardkey',
  'option',
];

/** Roles whose state (on, off, mixed) must be exposed. */
export const TOGGLE_ROLES: readonly string[] = ['checkbox', 'switch', 'radio', 'togglebutton'];

/** Roles whose value (a number in a range, or a text) must be exposed. */
export const ADJUSTABLE_ROLES: readonly string[] = ['adjustable', 'slider', 'progressbar', 'spinbutton'];

/** Roles for headings (`accessibilityRole="header"`, `role="heading"`). */
export const HEADING_ROLES: readonly string[] = ['header', 'heading'];

/** Roles for images. */
export const IMAGE_ROLES: readonly string[] = ['image', 'img'];

/** Host types of React Native's text inputs, in Jest and on device. */
export const TEXT_INPUT_TYPES: readonly string[] = [
  'TextInput',
  'RCTSinglelineTextInputView',
  'RCTMultilineTextInputView',
  'AndroidTextInput',
];

/** Host types of React Native's images. */
export const IMAGE_TYPES: readonly string[] = ['Image', 'RCTImageView', 'ExpoImage', 'ViewManagerAdapter_ExpoImage'];

/** Host types of React Native's text. */
export const TEXT_TYPES: readonly string[] = ['Text', 'RCTText', 'RCTVirtualText'];

/** Host types of React Native's switch. */
export const SWITCH_TYPES: readonly string[] = ['RCTSwitch', 'AndroidSwitch', 'Switch'];
