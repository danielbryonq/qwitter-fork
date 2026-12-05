import routes from 'src/router/routes'

describe('routes config', () => {
  it('has a root path "/"', () => {
    const root = routes.find(r => r.path === '/')
    expect(root).toBeDefined()
  })

  it('root route uses a lazy-loaded component', () => {
    const root = routes.find(r => r.path === '/')
    expect(typeof root.component).toBe('function')
  })

  it('has a child route "" (Home) under "/"', () => {
    const root = routes.find(r => r.path === '/')
    const home = root.children.find(c => c.path === '')
    expect(home).toBeDefined()
    expect(home.name).toBe('Home')
  })

  it('home child route uses a lazy-loaded component', () => {
    const root = routes.find(r => r.path === '/')
    const home = root.children.find(c => c.path === '')
    expect(typeof home.component).toBe('function')
  })

  it('has a child route "/about" with name "About"', () => {
    const root = routes.find(r => r.path === '/')
    const about = root.children.find(c => c.path === '/about')
    expect(about).toBeDefined()
    expect(about.name).toBe('About')
  })

  it('/about child route uses a lazy-loaded component', () => {
    const root = routes.find(r => r.path === '/')
    const about = root.children.find(c => c.path === '/about')
    expect(typeof about.component).toBe('function')
  })

  it('has a wildcard "*" catch-all route', () => {
    const wildcard = routes.find(r => r.path === '*')
    expect(wildcard).toBeDefined()
  })

  it('wildcard route uses a lazy-loaded component', () => {
    const wildcard = routes.find(r => r.path === '*')
    expect(typeof wildcard.component).toBe('function')
  })
})
