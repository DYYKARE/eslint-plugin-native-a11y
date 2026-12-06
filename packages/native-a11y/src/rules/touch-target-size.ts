import { isInteractive } from '../element';
import type { AuditRule } from '../rule';
import { describeElement, numberOption } from '../rule';
import { flattenStyle } from '../tree';

function hitSlopOf(value: unknown): { horizontal: number; vertical: number } {
  if (typeof value === 'number') return { horizontal: value * 2, vertical: value * 2 };
  if (typeof value !== 'object' || value === null) return { horizontal: 0, vertical: 0 };
  const side = (key: string): number => {
    const n: unknown = Reflect.get(value, key);
    return typeof n === 'number' ? n : 0;
  };
  return { horizontal: side('left') + side('right'), vertical: side('top') + side('bottom') };
}

const rule: AuditRule = {
  id: 'touch-target-size',
  wcag: ['2.5.8'],
  description: 'Pressable targets are at least 24×24 (WCAG 2.5.8), counting hitSlop. Only sizes set as numbers are checked.',
  fix: 'Make it larger, or add hitSlop to make the touch area larger (44 on iOS and 48 on Android is better).',
  defaultOptions: { minimum: 24 },
  check(element, { options }) {
    if (!isInteractive(element)) return null;
    const minimum = numberOption(options, 'minimum', 24);
    const style = flattenStyle(element.props.style);
    const slop = hitSlopOf(element.props.hitSlop);
    const size = (key: 'width' | 'height', extra: number): number | undefined => {
      const value = style[key] ?? style[key === 'width' ? 'minWidth' : 'minHeight'];
      return typeof value === 'number' ? value + extra : undefined;
    };
    const width = size('width', slop.horizontal);
    const height = size('height', slop.vertical);
    const tooSmall = (width !== undefined && width < minimum) || (height !== undefined && height < minimum);
    if (!tooSmall) return null;
    return `${describeElement(element)} has a touch area of ${width ?? '?'}×${height ?? '?'} (with hitSlop), smaller than ${minimum}×${minimum}.`;
  },
};

export default rule;
