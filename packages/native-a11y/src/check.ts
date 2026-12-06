import type { AuditRule } from './rule';
import { rules as allRules } from './rules';
import type { HostElement } from './tree';
import { describePath, readTree, visibleElements } from './tree';

/** `'off'`, `'error'`, or `['error', options]`. */
export type RuleSetting = 'off' | 'error' | readonly ['error', Readonly<Record<string, unknown>>];

export interface CheckOptions {
  /** Turn rules off, or pass them options: `{ 'touch-target-size': ['error', { minimum: 44 }] }`. */
  readonly rules?: Readonly<Record<string, RuleSetting>>;
}

export interface Violation {
  readonly rule: string;
  readonly wcag: readonly string[];
  /** What is wrong, in one sentence. */
  readonly message: string;
  /** How to fix it, in one sentence. */
  readonly fix: string;
  /** Where the element is: `LoginScreen > View > View[testID="close"]`. */
  readonly path: string;
  readonly element: HostElement;
}

let defaults: CheckOptions = {};

/** Sets options for every later check, for example in a Jest setup file. */
export function configure(options: CheckOptions): void {
  defaults = { rules: { ...defaults.rules, ...options.rules } };
}

/** Clears what `configure` set. */
export function resetConfiguration(): void {
  defaults = {};
}

function settingFor(rule: AuditRule, options: CheckOptions): RuleSetting {
  return options.rules?.[rule.id] ?? defaults.rules?.[rule.id] ?? 'error';
}

function knownRuleIds(): Set<string> {
  return new Set(allRules.map((rule) => rule.id));
}

/**
 * Checks a rendered tree and returns every problem found, in tree order.
 * Accepts `screen.root` (React Native Testing Library), `renderer.root`
 * (react-test-renderer), a renderer itself, or `toJSON()` output.
 */
export function checkAccessibility(tree: unknown, options: CheckOptions = {}): Violation[] {
  const known = knownRuleIds();
  for (const id of Object.keys({ ...defaults.rules, ...options.rules })) {
    if (!known.has(id)) throw new Error(`native-a11y: unknown rule "${id}". Known rules: ${[...known].join(', ')}.`);
  }
  const root = readTree(tree);
  const active = allRules
    .map((rule) => ({ rule, setting: settingFor(rule, options) }))
    .filter(({ setting }) => setting !== 'off');

  const violations: Violation[] = [];
  for (const element of visibleElements(root)) {
    for (const { rule, setting } of active) {
      const ruleOptions = { ...rule.defaultOptions, ...(Array.isArray(setting) ? setting[1] : {}) };
      const message = rule.check(element, { root, options: ruleOptions });
      if (message !== null) {
        violations.push({ rule: rule.id, wcag: rule.wcag, message, fix: rule.fix, path: describePath(element), element });
      }
    }
  }
  return violations;
}
