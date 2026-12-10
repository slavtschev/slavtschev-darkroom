import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      '.astro/**',
      '.vercel/**',
      'node_modules/**',
      'reference/**',
      'src/lib/tokens.ts',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  ...astro.configs['jsx-a11y-recommended'],
  {
    files: ['**/*.{ts,mts,astro}'],
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
    },
  },
  {
    /*
     * `role="list"` on a <ul> is redundant on paper and necessary in practice:
     * Safari drops list semantics from a list that has `list-style: none` or a
     * flex/grid display, and most lists on this site are one or the other. The
     * reset only removes the bullets from `ul[role='list']`, so restating the
     * role is how a list stays a list for VoiceOver.
     */
    files: ['**/*.astro'],
    rules: {
      'astro/jsx-a11y/no-redundant-roles': 'off',
    },
  },
  {
    // Build-time scripts and configs run in Node and may log freely.
    files: ['tokens/**/*.mjs', 'scripts/**/*.mjs', '*.config.{js,mjs,ts}'],
    languageOptions: {
      /*
       * Node, and the browser too: scripts/look.mjs drives a real page, so the
       * bodies it hands to page.evaluate() run in the browser, in this file.
       */
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  {
    // Playwright tests.
    files: ['tests/**/*.ts'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
);
