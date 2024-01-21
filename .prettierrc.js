/** @type {import('prettier').Config} */
module.exports = {
  printWidth: 120,
  semi: true,
  singleQuote: true,
  jsxSingleQuote: true,
  tabWidth: 2,
  trailingComma: 'es5',
  useTabs: false,

  arrowParens: 'avoid',
  proseWrap: 'preserve',
  bracketSpacing: true,

  eslintIntegration: false,
  stylelintIntegration: false,
  tslintIntegration: false,

  plugins: [require.resolve('prettier-plugin-astro')],

  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
};
