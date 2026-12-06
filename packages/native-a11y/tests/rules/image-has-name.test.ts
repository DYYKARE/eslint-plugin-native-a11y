import rule from '../../src/rules/image-has-name';
import { h, image, testRule } from '../helpers';

testRule(rule, {
  valid: [
    { name: 'decorative (not accessible)', tree: image() },
    { name: 'accessible with a label', tree: image({ accessible: true, accessibilityLabel: 'A brown goat' }) },
    { name: 'alt', tree: image({ accessible: true, alt: 'A brown goat' }) },
    { name: 'role image with a label', tree: h('View', { role: 'img', 'aria-label': 'Chart: sales up 20%' }) },
  ],
  invalid: [
    { name: 'accessible image, no label', tree: image({ accessible: true }), messages: ['no text alternative'] },
    { name: 'role image, no label', tree: h('View', { accessibilityRole: 'image' }), messages: ['no text alternative'] },
  ],
});
