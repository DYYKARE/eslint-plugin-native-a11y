import type { Linter as LinterType, Rule } from 'eslint';
import { ESLINT_MAJOR, eslint } from './eslint';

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

  const rules: LinterType.RulesRecord = { 't/r': ['error', ...options] };
  let linter: LinterType;
  let config: LinterType.Config | LinterType.Config[];
  if (ESLINT_MAJOR === 8) {
    // eslintrc, the way ESLint 8.57 users configure it
    linter = new eslint.Linter({ configType: 'eslintrc' } as never);
    Reflect.apply(Reflect.get(linter, 'defineRule'), linter, ['t/r', spyRule]);
    config = {
      rules,
      parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
    } as never;
  } else {
    linter = new eslint.Linter({ configType: 'flat' });
    config = [
      {
        plugins: { t: { rules: { r: spyRule } } },
        rules,
        languageOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module',
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
      },
    ];
  }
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
