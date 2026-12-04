const path = require('path')

module.exports = {
  testEnvironment: 'jsdom',

  // Transform .vue files with vue-jest and .js files with babel-jest
  transform: {
    '^.+\\.vue$': 'vue-jest',
    '^.+\\.js$': 'babel-jest'
  },

  // Resolve Quasar / src aliases used in the project source
  moduleNameMapper: {
    '^quasar$': path.resolve(__dirname, 'node_modules/quasar/dist/quasar.common.js'),
    '^quasar/(.*)$': path.resolve(__dirname, 'node_modules/quasar/$1'),
    '^src/(.*)$': path.resolve(__dirname, 'src/$1'),
    '^layouts/(.*)$': path.resolve(__dirname, 'src/layouts/$1'),
    '^pages/(.*)$': path.resolve(__dirname, 'src/pages/$1'),
    '^components/(.*)$': path.resolve(__dirname, 'src/components/$1'),
    '^assets/(.*)$': path.resolve(__dirname, 'src/assets/$1'),
    // Stub CSS/SASS imports that Jest cannot process
    '\\.(css|sass|scss)$': '<rootDir>/tests/unit/__mocks__/fileMock.js'
  },

  // Setup file that installs Quasar into Vue
  setupFiles: ['<rootDir>/tests/unit/jest.setup.js'],

  // Where to find tests
  testMatch: [
    '**/tests/unit/**/*.spec.js'
  ],

  // Collect coverage from source files
  collectCoverageFrom: [
    'src/**/*.{js,vue}',
    '!src/index.template.html'
  ]
}
