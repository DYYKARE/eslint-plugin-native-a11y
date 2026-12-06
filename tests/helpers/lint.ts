import { Linter } from 'eslint';
import type { Rule } from 'eslint';

export interface Report {
  readonly message: string;
  readonly nodeType: string;
  readonly line: number;
  readonly column: number;
  readonly suggestionOutputs: readonly string[];
  readonly fixed: boolean;
}

export interface LintResult {
  readonly reports: readonly Report[];
  readonly output: string;
}

interface Recorded {
  readonly nodeType: string;
  readonly line: number;
  readonly column: number;
}

/**
 * Lints `code` with one rule and records each report's node type. ESLint 10 no longer
 * puts `nodeType` on lint messages, and the old plugin's tests assert it.
 */
export function lintWithRule(
  rule: Rule.RuleModule,
  code: string,
  options: readonly unknown[] = [],
): LintResult {
  const recorded: Recorded[] = [];
  const spyRule: Rule.RuleModule = {
    meta: rule.meta ?? {},
    create(context) {
      const report = (descriptor: Rule.ReportDescriptor): void => {
        if ('node' in descriptor && descriptor.node.loc) {
          recorded.push({
            nodeType: descriptor.node.type,
            line: descriptor.node.loc.start.line,
            column: descriptor.node.loc.start.column + 1,
          });
        }
        context.report(descriptor);
      };
      const spy: Rule.RuleContext = Object.create(context, { report: { value: report } });
      return rule.create(spy);
    },
  };

  const config: Linter.Config[] = [
    {
      plugins: { t: { rules: { r: spyRule } } },
      rules: { 't/r': ['error', ...options] },
      languageOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
    },
  ];
  const linter = new Linter({ configType: 'flat' });
  const messages = linter.verify(code, config);
  const fatal = messages.find((m) => m.fatal === true);
  if (fatal) throw new Error(`Parse error: ${fatal.message}\n${code}`);

  const unused = [...recorded];
  const reports = messages.map((message) => {
    const index = unused.findIndex((r) => r.line === message.line && r.column === message.column);
    const match = index >= 0 ? unused.splice(index, 1)[0] : undefined;
    return {
      message: message.message,
      nodeType: match?.nodeType ?? 'unknown',
      line: message.line,
      column: message.column,
      fixed: message.fix !== undefined,
      suggestionOutputs: (message.suggestions ?? []).map(
        (s) => code.slice(0, s.fix.range[0]) + s.fix.text + code.slice(s.fix.range[1]),
      ),
    };
  });
  const output = linter.verifyAndFix(code, config).output;
  return { reports, output };
}
