// Mock Firebase so importing PageHome (which imports firebase) doesn't throw
jest.mock('src/boot/firebase', () => ({
  __esModule: true,
  default: {
    collection: jest.fn(() => ({
      orderBy: jest.fn(() => ({ onSnapshot: jest.fn() })),
      add: jest.fn(),
      doc: jest.fn(() => ({ delete: jest.fn(), update: jest.fn() }))
    }))
  }
}))

import routes from 'src/router/routes'

describe('router/routes.js', () => {
  it('exports an array', () => {
    expect(Array.isArray(routes)).toBe(true)
  })

  // ── Root layout route ───────────────────────────────────────────────────────
  describe('root route ("/")', () => {
    const root = routes[0]

    it('has path "/"', () => {
      expect(root.path).toBe('/')
    })

    it('component is a lazy-load function', () => {
      expect(typeof root.component).toBe('function')
    })

    it('lazy-loads MainLayout', async () => {
      const mod = await root.component()
      expect(mod.default.name).toBe('MainLayout')
    })

    // ── Children ──────────────────────────────────────────────────────────────
    describe('children', () => {
      it('has exactly 2 child routes', () => {
        expect(root.children).toHaveLength(2)
      })

      describe('Home child (path "")', () => {
        const home = root.children[0]

        it('has path ""', () => {
          expect(home.path).toBe('')
        })

        it('has name "Home"', () => {
          expect(home.name).toBe('Home')
        })

        it('component is a lazy-load function', () => {
          expect(typeof home.component).toBe('function')
        })

        it('lazy-loads PageHome', async () => {
          const mod = await home.component()
          expect(mod.default.name).toBe('PageHome')
        })
      })

      describe('About child (path "/about")', () => {
        const about = root.children[1]

        it('has path "/about"', () => {
          expect(about.path).toBe('/about')
        })

        it('has name "About"', () => {
          expect(about.name).toBe('About')
        })

        it('component is a lazy-load function', () => {
          expect(typeof about.component).toBe('function')
        })

        it('lazy-loads PageAbout', async () => {
          const mod = await about.component()
          expect(mod.default.name).toBe('PageAbout')
        })
      })
    })
  })

  // ── 404 catch-all route ─────────────────────────────────────────────────────
  describe('catch-all route ("*")', () => {
    const notFound = routes[routes.length - 1]

    it('has path "*"', () => {
      expect(notFound.path).toBe('*')
    })

    it('component is a lazy-load function', () => {
      expect(typeof notFound.component).toBe('function')
    })

    it('lazy-loads Error404', async () => {
      const mod = await notFound.component()
      expect(mod.default.name).toBe('Error404')
    })
  })
})
