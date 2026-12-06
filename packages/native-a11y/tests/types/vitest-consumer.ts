// Type test (checked by `npm run typecheck`, never run): what a Vitest user writes.
import { expect } from 'vitest';
import '../../src/vitest.mjs';

declare const tree: unknown;

expect(tree).toBeAccessible();
expect(tree).not.toBeAccessible({ rules: { 'no-disabled-font-scaling': 'off' } });
