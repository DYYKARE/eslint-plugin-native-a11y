import { readdirSync } from 'node:fs';
import { defineConfig } from 'vitepress';

const REPO_URL = 'https://github.com/imssurya/eslint-plugin-native-a11y';

function ruleNames(folder: string): string[] {
  return readdirSync(new URL(folder, import.meta.url))
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.slice(0, -3))
    .sort();
}

const lintRules = ruleNames('../../docs/rules/');
const testRules = ruleNames('../../packages/native-a11y/docs/rules/');

export default defineConfig({
  title: 'native-a11y',
  description: 'Accessibility lint rules and test-time checks for React Native and Expo, mapped to WCAG.',
  lang: 'en',
  base: '/eslint-plugin-native-a11y/',
  cleanUrls: true,
  themeConfig: {
    nav: [
      { text: 'Lint', link: '/guide/lint' },
      { text: 'Tests', link: '/guide/test' },
      { text: 'Migrate', link: '/guide/migration' },
      {
        text: 'Rules',
        items: [
          { text: 'Lint rules', link: '/rules/' },
          { text: 'Test-time rules', link: '/test-rules/' },
        ],
      },
    ],
    sidebar: [
      {
        text: 'Guides',
        items: [
          { text: 'Lint setup', link: '/guide/lint' },
          { text: 'Test-time checks', link: '/guide/test' },
          { text: 'Migrating from eslint-plugin-react-native-a11y', link: '/guide/migration' },
        ],
      },
      {
        text: 'Lint rules',
        link: '/rules/',
        collapsed: true,
        items: lintRules.map((name) => ({ text: name, link: `/rules/${name}` })),
      },
      {
        text: 'Test-time rules',
        link: '/test-rules/',
        collapsed: true,
        items: testRules.map((name) => ({ text: name, link: `/test-rules/${name}` })),
      },
    ],
    search: { provider: 'local' },
    editLink: {
      // Points generated pages (see scripts/sync-docs.mjs) at their source. VitePress copies this
      // function into the page as text, so it can't use anything defined outside it.
      pattern: ({ filePath }) => {
        const edit = 'https://github.com/imssurya/eslint-plugin-native-a11y/edit/main/';
        const rule = filePath.match(/^(test-)?rules\/([\w-]+)\.md$/);
        if (rule && rule[2] !== 'index') {
          return `${edit}${rule[1] ? 'packages/native-a11y/' : ''}docs/rules/${rule[2]}.md`;
        }
        if (['guide/lint.md', 'guide/migration.md', 'rules/index.md'].includes(filePath)) return `${edit}README.md`;
        if (['guide/test.md', 'test-rules/index.md'].includes(filePath)) return `${edit}packages/native-a11y/README.md`;
        return `${edit}website/${filePath}`;
      },
      text: 'Edit this page on GitHub',
    },
    socialLinks: [
      { icon: 'github', link: REPO_URL },
      { icon: 'npm', link: 'https://www.npmjs.com/package/eslint-plugin-native-a11y' },
    ],
    footer: {
      message: 'MIT licensed. Contributions welcome: see CONTRIBUTING.md on GitHub.',
    },
  },
});
