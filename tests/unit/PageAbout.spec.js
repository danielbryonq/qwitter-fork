import { shallowMount } from '@vue/test-utils'
import PageAbout from 'src/pages/PageAbout.vue'

describe('PageAbout.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = shallowMount(PageAbout, {
      stubs: {
        'q-page': { template: '<div class="q-page"><slot /></div>' }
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
    expect(wrapper.vm.$options.name).toBe('PageAbout')
  })

  it('renders an h4 heading with "About Qwitter"', () => {
    expect(wrapper.find('h4').text()).toBe('About Qwitter')
  })

  it('renders two paragraphs of body text', () => {
    const paragraphs = wrapper.findAll('p')
    expect(paragraphs.length).toBe(2)
  })
})
