import { afterEach, describe, expect, it } from 'vitest';
import { checkAccessibility, configure, resetConfiguration } from '../src/check';
import { pressable, text } from './helpers';

afterEach(() => resetConfiguration());

const smallButton = pressable({ accessibilityRole: 'button', style: { width: 30, height: 30 } }, text('OK'));

describe('options', () => {
  it('runs every rule by default', () => {
    expect(checkAccessibility(pressable({}, text('OK'))).map((v) => v.rule)).toEqual(['pressable-has-role']);
  });

  it('turns a rule off', () => {
    expect(checkAccessibility(pressable({}, text('OK')), { rules: { 'pressable-has-role': 'off' } })).toEqual([]);
  });

  it('passes rule options', () => {
    expect(checkAccessibility(smallButton)).toEqual([]);
    const strict = checkAccessibility(smallButton, { rules: { 'touch-target-size': ['error', { minimum: 44 }] } });
    expect(strict.map((v) => v.rule)).toEqual(['touch-target-size']);
  });

  it('configure() sets defaults; per-call options win', () => {
    configure({ rules: { 'touch-target-size': ['error', { minimum: 44 }] } });
    expect(checkAccessibility(smallButton)).toHaveLength(1);
    expect(checkAccessibility(smallButton, { rules: { 'touch-target-size': 'off' } })).toEqual([]);
    resetConfiguration();
    expect(checkAccessibility(smallButton)).toEqual([]);
  });

  it('rejects unknown rule ids', () => {
    expect(() => checkAccessibility(smallButton, { rules: { 'no-such-rule': 'off' } })).toThrow(/unknown rule "no-such-rule"/);
  });

  it('gives each violation its WCAG criteria and fix', () => {
    const [violation] = checkAccessibility(pressable({}, text('OK')));
    expect(violation).toMatchObject({ rule: 'pressable-has-role', wcag: ['4.1.2'], fix: expect.stringContaining('accessibilityRole="button"') });
  });
});
