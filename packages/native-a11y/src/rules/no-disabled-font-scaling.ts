import { isTextInput } from '../element';
import { TEXT_TYPES } from '../roles';
import type { AuditRule } from '../rule';
import { describeElement, numberOption } from '../rule';

const rule: AuditRule = {
  id: 'no-disabled-font-scaling',
  wcag: ['1.4.4'],
  description: 'Text can grow to 200% with the system text size: no allowFontScaling={false}, no maxFontSizeMultiplier below 2.',
  fix: 'Let the text scale and make the layout survive large sizes; for tab bars, use the Large Content Viewer on iOS.',
  defaultOptions: { minimumMultiplier: 2 },
  check(element, { options }) {
    if (!TEXT_TYPES.includes(element.type) && !isTextInput(element)) return null;
    if (element.props.allowFontScaling === false) {
      return `${describeElement(element)} has allowFontScaling={false}, so it ignores the text size people chose.`;
    }
    const minimum = numberOption(options, 'minimumMultiplier', 2);
    const multiplier = element.props.maxFontSizeMultiplier;
    if (typeof multiplier === 'number' && multiplier > 0 && multiplier < minimum) {
      return `${describeElement(element)} caps text at ${Math.round(multiplier * 100)}% (maxFontSizeMultiplier={${multiplier}}).`;
    }
    return null;
  },
};

export default rule;
