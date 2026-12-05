const Vue = require('vue').default || require('vue')
const Quasar = require('quasar').default || require('quasar')

// Install Quasar into Vue so components resolve without errors during tests
Vue.use(Quasar)
