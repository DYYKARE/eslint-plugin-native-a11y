/**
 * `import 'native-a11y/extend-expect'` in a Jest setup file (or Vitest with
 * `globals: true`) adds `toBeAccessible()` to the global `expect`.
 * In Vitest without globals, import 'native-a11y/vitest' instead.
 */
import type { CheckOptions } from './check';
import { toBeAccessible } from './matcher';

const globalExpect: unknown = Reflect.get(globalThis, 'expect');
const extend: unknown = typeof globalExpect === 'function' ? Reflect.get(globalExpect, 'extend') : undefined;
if (typeof extend !== 'function') {
  throw new Error(
    'native-a11y/extend-expect needs a global `expect` (Jest, or Vitest with globals: true). In Vitest without globals, import "native-a11y/vitest".',
  );
}
Reflect.apply(extend, globalExpect, [{ toBeAccessible }]);

declare global {
  // Jest's matcher types (@types/jest and jest-expo) live in the global `jest` namespace.
  namespace jest {
    interface Matchers<R, T = {}> {
      /** Checks the rendered tree for accessibility problems (native-a11y). */
      toBeAccessible(options?: CheckOptions): R;
    }
  }
}
