import { shallowMount, createLocalVue } from '@vue/test-utils'
import Error404 from 'src/pages/Error404.vue'

const localVue = createLocalVue()

const quasarStubs = {
  'q-btn': { template: '<button />' }
}

function mountError404 () {
  return shallowMount(Error404, { localVue, stubs: quasarStubs })
}

describe('Error404.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mountError404()
  })

  afterEach(() => {
    wrapper.destroy()
  })

  it('has the correct component name', () => {
    expect(wrapper.vm.$options.name).toBe('Error404')
  })

  it('renders "404" in the page', () => {
    expect(wrapper.text()).toContain('404')
  })

  it('renders the "Oops. Nothing here..." message', () => {
    expect(wrapper.text()).toContain('Oops. Nothing here...')
  })

  it('renders a button to go home', () => {
    const btn = wrapper.find('button')
    expect(btn.exists()).toBe(true)
  })

  it('matches the snapshot', () => {
    expect(wrapper.html()).toMatchSnapshot()
  })
})
