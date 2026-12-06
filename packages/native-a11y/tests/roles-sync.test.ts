import { describe, expect, it } from 'vitest';
import { INTERACTIVE_ROLES as LINT_INTERACTIVE_ROLES } from '../../../src/util/components';
import { INTERACTIVE_ROLES } from '../src/roles';

describe('role lists match eslint-plugin-native-a11y', () => {
  it('INTERACTIVE_ROLES', () => {
    expect([...INTERACTIVE_ROLES].sort()).toEqual([...LINT_INTERACTIVE_ROLES].sort());
  });
});
