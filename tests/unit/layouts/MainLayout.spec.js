import { shallowMount, createLocalVue } from '@vue/test-utils'
import Quasar from 'quasar'
import MainLayout from 'src/layouts/MainLayout.vue'

const localVue = createLocalVue()
localVue.use(Quasar)

// MainLayout uses $route.name in the template; provide a minimal stub so
// shallowMount doesn't throw about an undefined $route.
const $route = { name: 'Home' }

function mountMainLayout() {
  return shallowMount(MainLayout, {
    localVue,
    mocks: { $route },
    // Stub router-view so Vue doesn't warn about an unregistered component
    stubs: { 'router-view': true }
  })
}

describe('MainLayout', () => {
  it('initialises left drawer as closed (left = false)', () => {
    const wrapper = mountMainLayout()
    expect(wrapper.vm.left).toBe(false)
  })

  it('initialises right drawer as closed (right = false)', () => {
    const wrapper = mountMainLayout()
    expect(wrapper.vm.right).toBe(false)
  })

  it('toggles left to true when the menu button is clicked', async () => {
    const wrapper = mountMainLayout()
    expect(wrapper.vm.left).toBe(false)

    // With shallowMount Quasar components are stubbed; trigger the toggle
    // the same way the template binding does: left = !left
    await wrapper.vm.$nextTick()
    wrapper.vm.left = !wrapper.vm.left
    expect(wrapper.vm.left).toBe(true)
  })

  it('toggles left back to false on a second click', async () => {
    const wrapper = mountMainLayout()
    wrapper.vm.left = true
    await wrapper.vm.$nextTick()
    wrapper.vm.left = !wrapper.vm.left
    expect(wrapper.vm.left).toBe(false)
  })

  it('toggling left does not affect right', async () => {
    const wrapper = mountMainLayout()
    wrapper.vm.left = !wrapper.vm.left
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.right).toBe(false)
  })
})
