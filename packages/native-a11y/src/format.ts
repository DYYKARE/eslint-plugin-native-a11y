import type { Violation } from './check';

const DOCS = 'https://github.com/imssurya/eslint-plugin-native-a11y/blob/main/packages/native-a11y/docs/rules';

/** A numbered, readable list of problems for a failed `toBeAccessible()`. */
export function formatViolations(violations: readonly Violation[]): string {
  const count = violations.length === 1 ? '1 accessibility problem' : `${violations.length} accessibility problems`;
  const items = violations.map((violation, index) =>
    [
      `${index + 1}. ${violation.rule} (WCAG ${violation.wcag.join(', ')})`,
      `   ${violation.message}`,
      `   Fix: ${violation.fix}`,
      `   At: ${violation.path}`,
      `   Docs: ${DOCS}/${violation.rule}.md`,
    ].join('\n'),
  );
  return [`Found ${count}:`, '', ...items].join('\n');
}
