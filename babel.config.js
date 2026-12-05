module.exports = api => {
  const isTest = api.env('test')

  return {
    presets: isTest
      ? [['@babel/preset-env', { targets: { node: 'current' } }]]
      : ['@quasar/babel-preset-app']
  }
}
