import { shallowMount, createLocalVue } from '@vue/test-utils'
import PageHome from 'src/pages/PageHome.vue'

// ─── Firebase mock ────────────────────────────────────────────────────────────
// jest.mock() is hoisted so we cannot reference variables declared above it.
// Instead we build the mock entirely inside the factory and expose it via
// jest.requireMock() after the fact.
jest.mock('src/boot/firebase', () => {
  const mockDelete     = jest.fn().mockResolvedValue()
  const mockUpdate     = jest.fn().mockResolvedValue()
  const mockAdd        = jest.fn().mockResolvedValue({ id: 'new-doc-id' })
  const mockDoc        = jest.fn(() => ({ delete: mockDelete, update: mockUpdate }))
  const mockOnSnapshot = jest.fn()
  const mockOrderBy    = jest.fn(() => ({ onSnapshot: mockOnSnapshot }))
  const mockCollection = jest.fn(() => ({ add: mockAdd, doc: mockDoc, orderBy: mockOrderBy }))

  return {
    __esModule: true,
    default: { collection: mockCollection },
    // expose individual mocks so tests can inspect / clear them
    _mocks: { mockDelete, mockUpdate, mockAdd, mockDoc, mockOnSnapshot, mockOrderBy, mockCollection }
  }
})

// ─── Quasar component stubs ───────────────────────────────────────────────────
const localVue = createLocalVue()
const quasarStubs = {
  'q-page':         { template: '<div><slot /></div>' },
  'q-scroll-area':  { template: '<div><slot /></div>' },
  'q-input':        { template: '<div />' },
  'q-btn':          { template: '<div />' },
  'q-separator':    { template: '<div />' },
  'q-list':         { template: '<div><slot /></div>' },
  'q-item':         { template: '<div><slot /></div>' },
  'q-item-section': { template: '<div><slot /></div>' },
  'q-item-label':   { template: '<div><slot /></div>' },
  'q-avatar':       { template: '<div><slot /></div>' },
  'transition-group': { template: '<div><slot /></div>' }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function makeChange(type, data, id = 'doc-1') {
  return { type, doc: { id, data: () => ({ ...data }) } }
}

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('PageHome.vue', () => {
  let wrapper
  let mocks
  let snapshotCallback

  beforeEach(() => {
    // Grab the exposed mock functions
    mocks = require('src/boot/firebase')._mocks

    // Capture the onSnapshot callback so tests can fire fake Firestore events
    mocks.mockOnSnapshot.mockImplementation((cb) => {
      snapshotCallback = cb
      return jest.fn() // unsubscribe stub
    })

    jest.clearAllMocks()
    snapshotCallback = null

    wrapper = shallowMount(PageHome, { localVue, stubs: quasarStubs })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  // helper: fire a snapshot event
  function fireSnapshot(changes) {
    snapshotCallback({ docChanges: () => changes })
  }

  // ── mounted() wires up the listener ─────────────────────────────────────────
  describe('mounted()', () => {
    it('calls db.collection("qweets").orderBy("date").onSnapshot()', () => {
      expect(mocks.mockCollection).toHaveBeenCalledWith('qweets')
      expect(mocks.mockOrderBy).toHaveBeenCalledWith('date')
      expect(mocks.mockOnSnapshot).toHaveBeenCalled()
      expect(typeof snapshotCallback).toBe('function')
    })
  })

  // ── addNewQweet() ────────────────────────────────────────────────────────────
  describe('addNewQweet()', () => {
    it('calls db.collection("qweets").add() with the correct shape', async () => {
      wrapper.setData({ newQweetContent: 'Hello world' })
      await wrapper.vm.addNewQweet()

      expect(mocks.mockCollection).toHaveBeenCalledWith('qweets')
      expect(mocks.mockAdd).toHaveBeenCalledWith(
        expect.objectContaining({ content: 'Hello world', liked: false })
      )
      const payload = mocks.mockAdd.mock.calls[0][0]
      expect(typeof payload.date).toBe('number')
      expect(payload.date).toBeCloseTo(Date.now(), -3)
    })

    it('clears newQweetContent after calling add()', async () => {
      wrapper.setData({ newQweetContent: 'Hello world' })
      await wrapper.vm.addNewQweet()
      expect(wrapper.vm.newQweetContent).toBe('')
    })
  })

  // ── deleteQweet() ────────────────────────────────────────────────────────────
  describe('deleteQweet()', () => {
    it('calls db.collection("qweets").doc(id).delete()', async () => {
      const qweet = { id: 'abc123', content: 'test', date: Date.now(), liked: false }
      await wrapper.vm.deleteQweet(qweet)

      expect(mocks.mockCollection).toHaveBeenCalledWith('qweets')
      expect(mocks.mockDoc).toHaveBeenCalledWith('abc123')
      expect(mocks.mockDelete).toHaveBeenCalled()
    })
  })

  // ── toggleLiked() ────────────────────────────────────────────────────────────
  describe('toggleLiked()', () => {
    it('calls update({ liked: true }) when qweet.liked is false', async () => {
      const qweet = { id: 'xyz', content: 'test', date: Date.now(), liked: false }
      await wrapper.vm.toggleLiked(qweet)

      expect(mocks.mockDoc).toHaveBeenCalledWith('xyz')
      expect(mocks.mockUpdate).toHaveBeenCalledWith({ liked: true })
    })

    it('calls update({ liked: false }) when qweet.liked is true', async () => {
      const qweet = { id: 'xyz', content: 'test', date: Date.now(), liked: true }
      await wrapper.vm.toggleLiked(qweet)

      expect(mocks.mockDoc).toHaveBeenCalledWith('xyz')
      expect(mocks.mockUpdate).toHaveBeenCalledWith({ liked: false })
    })
  })

  // ── onSnapshot — added ───────────────────────────────────────────────────────
  describe('onSnapshot handler — added', () => {
    it('unshifts a new qweet onto this.qweets', () => {
      fireSnapshot([makeChange('added', { content: 'First', date: 1000, liked: false }, 'id-1')])
      expect(wrapper.vm.qweets).toHaveLength(1)
      expect(wrapper.vm.qweets[0]).toMatchObject({ id: 'id-1', content: 'First' })
    })

    it('prepends new qweets so most-recent is first', () => {
      fireSnapshot([makeChange('added', { content: 'A', date: 1000, liked: false }, 'id-1')])
      fireSnapshot([makeChange('added', { content: 'B', date: 2000, liked: false }, 'id-2')])
      expect(wrapper.vm.qweets[0].id).toBe('id-2')
      expect(wrapper.vm.qweets[1].id).toBe('id-1')
    })
  })

  // ── onSnapshot — modified ────────────────────────────────────────────────────
  describe('onSnapshot handler — modified', () => {
    it('updates the existing qweet in-place', () => {
      fireSnapshot([makeChange('added',    { content: 'Original', date: 1000, liked: false }, 'id-1')])
      fireSnapshot([makeChange('modified', { content: 'Updated',  date: 1000, liked: true  }, 'id-1')])

      expect(wrapper.vm.qweets).toHaveLength(1)
      expect(wrapper.vm.qweets[0].content).toBe('Updated')
      expect(wrapper.vm.qweets[0].liked).toBe(true)
    })
  })

  // ── onSnapshot — removed ─────────────────────────────────────────────────────
  describe('onSnapshot handler — removed', () => {
    it('splices the qweet out of this.qweets', () => {
      fireSnapshot([makeChange('added',   { content: 'To delete', date: 1000, liked: false }, 'id-1')])
      expect(wrapper.vm.qweets).toHaveLength(1)

      fireSnapshot([makeChange('removed', { content: 'To delete', date: 1000, liked: false }, 'id-1')])
      expect(wrapper.vm.qweets).toHaveLength(0)
    })
  })
})
