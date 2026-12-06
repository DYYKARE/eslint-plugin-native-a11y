import type { HostElement } from './tree';

export interface RuleContext {
  /** The whole tree, for lookups such as `nativeID`. */
  readonly root: HostElement;
  /** This rule's options: its defaults merged with the user's. */
  readonly options: Readonly<Record<string, unknown>>;
}

/**
 * One check. `check` runs on every visible host element and returns what is wrong
 * with it, in one sentence, or `null`. Keep rules small: one problem each.
 */
export interface AuditRule {
  readonly id: string;
  /** WCAG 2.2 success criteria, such as "4.1.2". */
  readonly wcag: readonly string[];
  /** What the rule checks, for docs and `rules` listings. */
  readonly description: string;
  /** How to fix it, in one sentence. */
  readonly fix: string;
  readonly defaultOptions?: Readonly<Record<string, unknown>>;
  check(element: HostElement, context: RuleContext): string | null;
}

/** Reads a number option, falling back to the default. */
export function numberOption(options: Readonly<Record<string, unknown>>, key: string, fallback: number): number {
  const value = options[key];
  return typeof value === 'number' ? value : fallback;
}

/** `<Pressable testID="close">`: the element as people wrote it, for messages. */
export function describeElement(element: HostElement): string {
  const name = element.components[element.components.length - 1] ?? element.type;
  const { testID } = element.props;
  return typeof testID === 'string' ? `<${name} testID="${testID}">` : `<${name}>`;
}
