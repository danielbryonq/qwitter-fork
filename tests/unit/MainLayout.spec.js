import { shallowMount, createLocalVue } from '@vue/test-utils'
import MainLayout from 'src/layouts/MainLayout.vue'

// ─── Quasar component stubs ───────────────────────────────────────────────────
const localVue = createLocalVue()

// Silence "Failed to resolve directive: ripple" warnings
localVue.directive('ripple', {})

const quasarStubs = {
  'q-layout':        { template: '<div><slot /></div>' },
  'q-header':        { template: '<div><slot /></div>' },
  'q-toolbar':       { template: '<div><slot /></div>' },
  'q-toolbar-title': { template: '<div><slot /></div>' },
  'q-btn':           { template: '<button @click="$listeners.click && $listeners.click()"><slot /></button>' },
  'q-drawer':        { template: '<div><slot /></div>', props: ['value', 'side'] },
  'q-icon':          { template: '<span />' },
  'q-list':          { template: '<div><slot /></div>' },
  'q-item':          { template: '<div><slot /></div>', props: ['to'] },
  'q-item-section':  { template: '<div><slot /></div>' },
  'q-item-label':    { template: '<div><slot /></div>' },
  'q-input':         { template: '<div />' },
  'q-page-container':{ template: '<div><slot /></div>' },
  'router-view':     { template: '<div />' },
  'keep-alive':      { template: '<div><slot /></div>' }
}

// ─── Shared mount helper ──────────────────────────────────────────────────────
function mountLayout () {
  return shallowMount(MainLayout, {
    localVue,
    stubs: quasarStubs,
    mocks: {
      $route: { name: 'Home' }
    }
  })
}

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('MainLayout.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mountLayout()
  })

  afterEach(() => {
    wrapper.destroy()
  })

  // ── Default state ────────────────────────────────────────────────────────────
  describe('default data', () => {
    it('left drawer defaults to false', () => {
      expect(wrapper.vm.left).toBe(false)
    })

    it('right drawer defaults to false', () => {
      expect(wrapper.vm.right).toBe(false)
    })
  })

  // ── Drawer toggle ────────────────────────────────────────────────────────────
  describe('menu button toggle', () => {
    it('sets left to true when clicked while false', async () => {
      expect(wrapper.vm.left).toBe(false)
      const menuBtn = wrapper.find('button')
      await menuBtn.trigger('click')
      expect(wrapper.vm.left).toBe(true)
    })

    it('sets left back to false when clicked a second time', async () => {
      const menuBtn = wrapper.find('button')
      await menuBtn.trigger('click')
      expect(wrapper.vm.left).toBe(true)
      await menuBtn.trigger('click')
      expect(wrapper.vm.left).toBe(false)
    })

    it('toggling left does not affect right', async () => {
      const menuBtn = wrapper.find('button')
      await menuBtn.trigger('click')
      expect(wrapper.vm.right).toBe(false)
    })
  })

  // ── Nav links ────────────────────────────────────────────────────────────────
  describe('nav links', () => {
    it('renders a nav item pointing to "/"', () => {
      expect(wrapper.html()).toContain('Home')
    })

    it('renders a nav item pointing to "/about"', () => {
      expect(wrapper.html()).toContain('About')
    })
  })
})
