# Changelog

## 0.1.0 (unreleased)

First release.

- `toBeAccessible()` for Jest (`native-a11y/extend-expect`) and Vitest (`native-a11y/vitest`); `checkAccessibility()`, `configure()`.
- Reads React Native Testing Library 14 (test-renderer), RNTL 13 and react-test-renderer trees, and `toJSON()` output. No runtime dependencies.
- 11 rules: `pressable-has-name`, `pressable-has-role`, `text-input-has-name`, `image-has-name`, `heading-has-name`, `toggle-has-state`, `adjustable-has-value`, `no-nested-interactive`, `touch-target-size`, `no-disabled-font-scaling`, `label-not-test-id`.
- Checked against real React Native 0.88 renders under both renderers (`integration/`).
