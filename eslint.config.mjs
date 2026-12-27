import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import astroPlugin from 'eslint-plugin-astro';

export default tseslint.config(
  // 全局忽略（替代原 .eslintignore）
  {
    ignores: ['dist/**', '.astro/**', '.github/**', 'node_modules/**', 'types.generated.d.ts'],
  },

  // 相当于原 extends: 'eslint:recommended'
  js.configs.recommended,

  // 相当于原 env: { node, es2022, browser } + parserOptions
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser, ...globals.es2022 },
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },

  // 相当于原 overrides 里的 plugin:@typescript-eslint/recommended
  ...tseslint.configs.recommended,

  // astro 插件必须放在 tseslint 之后，保证 .astro 使用 astro-eslint-parser
  ...astroPlugin.configs.recommended,

  // 原 rules 逐条翻译
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrors: 'none', // 对齐 eslint 8 时代的行为
        },
      ],
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    files: ['**/*.js', '**/*.astro'],
    rules: { 'no-mixed-spaces-and-tabs': ['error', 'smart-tabs'] },
  }
);
