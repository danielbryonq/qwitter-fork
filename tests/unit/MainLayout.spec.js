import Vue from 'vue'
import { shallowMount } from '@vue/test-utils'
import MainLayout from 'src/layouts/MainLayout.vue'

// Register Quasar directives used in the template so Vue doesn't warn.
Vue.directive('ripple', {})

describe('MainLayout.vue', () => {
  let wrapper

  beforeEach(() => {
    // shallowMount auto-stubs all child components, so no Quasar components
    // need to be registered. We only need to mock $route.
    wrapper = shallowMount(MainLayout, {
      mocks: {
        $route: { name: 'Home' }
      }
    })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  it('renders without crashing', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('initialises left drawer as closed (false)', () => {
    expect(wrapper.vm.left).toBe(false)
  })

  it('initialises right drawer as closed (false)', () => {
    expect(wrapper.vm.right).toBe(false)
  })

  it('toggling left data property changes its value', async () => {
    expect(wrapper.vm.left).toBe(false)
    wrapper.vm.left = true
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.left).toBe(true)
  })

  it('toggling right data property changes its value', async () => {
    expect(wrapper.vm.right).toBe(false)
    wrapper.vm.right = true
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.right).toBe(true)
  })
})
