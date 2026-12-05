import { shallowMount } from '@vue/test-utils'
import Error404 from 'src/pages/Error404.vue'

describe('Error404.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = shallowMount(Error404, {
      stubs: {
        'q-btn': { template: '<button><slot /></button>' }
      }
    })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  it('renders without crashing', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('has the correct component name', () => {
    expect(wrapper.vm.$options.name).toBe('Error404')
  })

  it('displays "404" in the template', () => {
    expect(wrapper.text()).toContain('404')
  })

  it('displays "Oops. Nothing here..." message', () => {
    expect(wrapper.text()).toContain('Oops. Nothing here...')
  })

  it('renders a button to navigate home', () => {
    const btn = wrapper.find('button')
    expect(btn.exists()).toBe(true)
  })

  it('has a fullscreen container div', () => {
    const root = wrapper.find('div')
    expect(root.classes()).toContain('fullscreen')
  })
})
