/**
 * `import 'native-a11y/vitest'` in a Vitest setup file adds `toBeAccessible()` to
 * Vitest's `expect`, without needing `globals: true`.
 */
import { expect } from 'vitest';
import type { CheckOptions } from './check.js';
import { toBeAccessible } from './matcher.js';

expect.extend({ toBeAccessible });

declare module 'vitest' {
  // Vitest 5's own declaration: the type parameters must match it exactly to merge.
  // (Vitest 3 and 4 declared Matchers<T = any>; see the README for their snippet.)
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> {
    /** Checks the rendered tree for accessibility problems (native-a11y). */
    toBeAccessible(options?: CheckOptions): R;
  }
}
