module.exports = {
  presets: [
    ['@quasar/babel-preset-app', {
      // In the test environment Jest runs in Node (CommonJS), so we must
      // convert ES module import/export syntax to require/module.exports.
      // For all other environments the webpack build handles modules itself.
      modules: process.env.NODE_ENV === 'test' ? 'commonjs' : false
    }]
  ]
}
