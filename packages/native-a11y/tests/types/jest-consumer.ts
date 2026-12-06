// Type test (checked by `npm run typecheck`, never run): what a Jest user writes.
import '../../src/extend-expect';

declare const expect: (actual: unknown) => jest.Matchers<void>;
declare const tree: unknown;

expect(tree).toBeAccessible();
expect(tree).toBeAccessible({ rules: { 'touch-target-size': ['error', { minimum: 44 }], 'pressable-has-role': 'off' } });
