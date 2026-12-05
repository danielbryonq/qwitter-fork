module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    jest: true
  },
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module'
  },
  extends: [
    'plugin:vue/recommended',
    'eslint:recommended',
    'prettier'
  ],
  rules: {
    // Existing components (App, Error404, PageHome, PageAbout) don't follow
    // the multi-word naming convention — disable to avoid noisy errors.
    'vue/multi-word-component-names': 'off',

    // Allow console.log / console.error used throughout PageHome.vue
    'no-console': 'off'
  }
}
