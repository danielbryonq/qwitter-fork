import Vue from 'vue'

// Silence Vue's "Unknown custom element" and other [Vue warn] console noise
// during tests. All Quasar components are either stubbed or auto-stubbed by
// shallowMount; the warnings are expected and do not indicate test failures.
Vue.config.silent = true
