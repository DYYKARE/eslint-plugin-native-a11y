---
layout: home

hero:
  name: native-a11y
  text: Accessibility checks for React Native
  tagline: Lint rules for the code you write, and a test matcher for what actually renders. Every rule maps to a WCAG success criterion.
  actions:
    - theme: brand
      text: Lint setup
      link: /guide/lint
    - theme: alt
      text: Test-time checks
      link: /guide/test
    - theme: alt
      text: Migrate from eslint-plugin-react-native-a11y
      link: /guide/migration

features:
  - title: eslint-plugin-native-a11y
    details: Lint rules for React Native and Expo in ESLint 8, 9 and 10 and Oxlint. A drop-in successor to eslint-plugin-react-native-a11y; every one of its test cases passes unchanged.
    link: /rules/
    linkText: Lint rules
  - title: native-a11y
    details: expect(screen.root).toBeAccessible() checks the rendered tree in Jest or Vitest, through your own components, with React Native Testing Library or react-test-renderer.
    link: /test-rules/
    linkText: Test-time rules
  - title: Mapped to WCAG
    details: Each problem names its WCAG success criterion and how to fix it, which helps with the European Accessibility Act and the US ADA Title II rule.
    link: /guide/lint
    linkText: Get started
---
