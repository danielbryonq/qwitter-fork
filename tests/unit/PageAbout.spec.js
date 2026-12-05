import { shallowMount, createLocalVue } from '@vue/test-utils'
import PageAbout from 'src/pages/PageAbout.vue'

const localVue = createLocalVue()

const quasarStubs = {
  'q-page': { template: '<div><slot /></div>' }
}

function mountPageAbout () {
  return shallowMount(PageAbout, { localVue, stubs: quasarStubs })
}

describe('PageAbout.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mountPageAbout()
  })

  afterEach(() => {
    wrapper.destroy()
  })

  it('has the correct component name', () => {
    expect(wrapper.vm.$options.name).toBe('PageAbout')
  })

  it('renders an <h4> containing "About Qwitter"', () => {
    const h4 = wrapper.find('h4')
    expect(h4.exists()).toBe(true)
    expect(h4.text()).toContain('About Qwitter')
  })

  it('renders at least two body paragraphs', () => {
    const paragraphs = wrapper.findAll('p')
    expect(paragraphs.length).toBeGreaterThanOrEqual(2)
  })

  it('matches the snapshot', () => {
    expect(wrapper.html()).toMatchSnapshot()
  })
})
