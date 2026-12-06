import type { CheckOptions } from './check';
import { checkAccessibility } from './check';
import { formatViolations } from './format';

export interface MatcherResult {
  readonly pass: boolean;
  readonly message: () => string;
}

/**
 * `expect(screen.root).toBeAccessible()`. Works in Jest and Vitest: both call matchers
 * with the received value, then the arguments, and read `{ pass, message }`.
 */
export function toBeAccessible(received: unknown, options?: CheckOptions): MatcherResult {
  const violations = checkAccessibility(received, options);
  if (violations.length === 0) {
    return {
      pass: true,
      message: () => 'Expected accessibility problems, but the rendered tree has none.',
    };
  }
  return {
    pass: false,
    message: () => `Expected the rendered tree to be accessible.\n\n${formatViolations(violations)}`,
  };
}
