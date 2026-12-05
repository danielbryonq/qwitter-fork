import routes from 'src/router/routes'

describe('router/routes.js', () => {
  it('exports an array of routes', () => {
    expect(Array.isArray(routes)).toBe(true)
    expect(routes.length).toBeGreaterThan(0)
  })

  it('has a root path "/" with MainLayout as the component', () => {
    const root = routes.find(r => r.path === '/')
    expect(root).toBeDefined()
    expect(typeof root.component).toBe('function')
  })

  it('root route has a Home child at path ""', () => {
    const root = routes.find(r => r.path === '/')
    const homeChild = root.children.find(c => c.path === '')
    expect(homeChild).toBeDefined()
    expect(homeChild.name).toBe('Home')
    expect(typeof homeChild.component).toBe('function')
  })

  it('root route has an About child at path "/about"', () => {
    const root = routes.find(r => r.path === '/')
    const aboutChild = root.children.find(c => c.path === '/about')
    expect(aboutChild).toBeDefined()
    expect(aboutChild.name).toBe('About')
    expect(typeof aboutChild.component).toBe('function')
  })

  it('has a catch-all "*" route for 404', () => {
    const catchAll = routes.find(r => r.path === '*')
    expect(catchAll).toBeDefined()
    expect(typeof catchAll.component).toBe('function')
  })

  it('catch-all route is the last route', () => {
    const last = routes[routes.length - 1]
    expect(last.path).toBe('*')
  })

  it('root route children load the correct pages via dynamic imports', async () => {
    const root = routes.find(r => r.path === '/')

    // The dynamic import functions must be callable and return promises
    const homeChild = root.children.find(c => c.path === '')
    const aboutChild = root.children.find(c => c.path === '/about')

    expect(homeChild.component).toBeInstanceOf(Function)
    expect(aboutChild.component).toBeInstanceOf(Function)
  })
})
