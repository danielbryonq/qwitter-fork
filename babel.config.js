module.exports = {
  presets: [
    '@quasar/babel-preset-app'
  ],
  env: {
    // In the test environment (NODE_ENV=test, set by Jest) we additionally
    // activate @babel/preset-env targeting the current Node version so that
    // ES module import/export syntax is transpiled to CommonJS — required for
    // Jest's module system.  Babel MERGES env presets with the top-level array,
    // so @quasar/babel-preset-app remains active for .vue SFC transforms.
    test: {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' }, modules: 'commonjs' }]
      ]
    }
  }
}
