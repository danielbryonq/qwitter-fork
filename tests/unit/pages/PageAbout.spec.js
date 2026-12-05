import { shallowMount, createLocalVue } from '@vue/test-utils'
import Quasar from 'quasar'
import PageAbout from 'src/pages/PageAbout.vue'

const localVue = createLocalVue()
localVue.use(Quasar)

function mountPageAbout() {
  return shallowMount(PageAbout, { localVue })
}

describe('PageAbout', () => {
  it('renders the "About Qwitter" heading', () => {
    const wrapper = mountPageAbout()
    expect(wrapper.text()).toContain('About Qwitter')
  })

  it('has the correct component name', () => {
    expect(PageAbout.name).toBe('PageAbout')
  })

  it('renders at least one paragraph of body text', () => {
    const wrapper = mountPageAbout()
    const paragraphs = wrapper.findAll('p')
    expect(paragraphs.length).toBeGreaterThan(0)
  })
})
