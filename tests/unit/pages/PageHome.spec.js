import { shallowMount, createLocalVue } from '@vue/test-utils'
import Quasar from 'quasar'

// jest.mock is hoisted above all imports by babel-jest.
// The factory MUST be self-contained (no references to outer-scope variables)
// because those variables are not yet initialised at hoist time.
jest.mock('src/boot/firebase', () => {
  const mockAdd = jest.fn(() => Promise.resolve({ id: 'new-doc-id' }))
  const mockDelete = jest.fn(() => Promise.resolve())
  const mockUpdate = jest.fn(() => Promise.resolve())
  let _snapshotCallback = null

  const mockDoc = jest.fn(() => ({ delete: mockDelete, update: mockUpdate }))
  const mockOnSnapshot = jest.fn((cb) => { _snapshotCallback = cb; return () => {} })
  const mockOrderBy = jest.fn(() => ({ onSnapshot: mockOnSnapshot }))
  const mockCollection = jest.fn(() => ({
    add: mockAdd,
    doc: mockDoc,
    orderBy: mockOrderBy
  }))

  const db = { collection: mockCollection }

  // Expose helpers on the db object so tests can reach them via jest.requireMock.
  // The factory returns the raw db object; with Babel's CJS interop (no __esModule flag),
  // `import db from 'src/boot/firebase'` receives the whole returned object as the default,
  // which is exactly what PageHome.vue uses.
  db._mocks = { mockAdd, mockDelete, mockUpdate, mockDoc, mockOrderBy, mockCollection, mockOnSnapshot }
  db._getSnapshotCallback = () => _snapshotCallback
  db._setSnapshotCallback = (cb) => { _snapshotCallback = cb }

  return db
})

// Grab references to the mock stubs AFTER jest.mock has been evaluated.
// jest.requireMock returns the mock module synchronously.
const mockDb = jest.requireMock('src/boot/firebase')
const { mockAdd, mockDelete, mockUpdate, mockDoc, mockOrderBy, mockCollection, mockOnSnapshot } = mockDb._mocks

import PageHome from 'src/pages/PageHome.vue'

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeDocChange(type, data, id = 'doc-1') {
  return { type, doc: { id, data: () => ({ ...data }) } }
}

function fireSnapshot(changes) {
  const cb = mockDb._getSnapshotCallback()
  if (!cb) throw new Error('onSnapshot callback not registered — component not mounted?')
  cb({ docChanges: () => changes })
}

const localVue = createLocalVue()
localVue.use(Quasar)

function mountPageHome() {
  return shallowMount(PageHome, { localVue })
}

// ── Tests ─────────────────────────────────────────────────────────────────────
describe('PageHome', () => {
  beforeEach(() => {
    mockAdd.mockClear()
    mockDelete.mockClear()
    mockUpdate.mockClear()
    mockDoc.mockClear()
    mockOrderBy.mockClear()
    mockCollection.mockClear()
    mockOnSnapshot.mockClear()
    mockDb._setSnapshotCallback(null)
  })

  // ── addNewQweet ─────────────────────────────────────────────────────────────
  describe('addNewQweet', () => {
    it('calls db.collection("qweets").add() with correct payload', async () => {
      const wrapper = mountPageHome()
      await wrapper.setData({ newQweetContent: 'Hello Qwitter!' })
      await wrapper.vm.addNewQweet()

      expect(mockCollection).toHaveBeenCalledWith('qweets')
      expect(mockAdd).toHaveBeenCalledWith(
        expect.objectContaining({ content: 'Hello Qwitter!', liked: false })
      )
      const payload = mockAdd.mock.calls[0][0]
      expect(typeof payload.date).toBe('number')
    })

    it('clears newQweetContent after calling add()', async () => {
      const wrapper = mountPageHome()
      await wrapper.setData({ newQweetContent: 'Clear me' })
      await wrapper.vm.addNewQweet()
      expect(wrapper.vm.newQweetContent).toBe('')
    })
  })

  // ── deleteQweet ─────────────────────────────────────────────────────────────
  describe('deleteQweet', () => {
    it('calls db.collection("qweets").doc(id).delete()', async () => {
      const wrapper = mountPageHome()
      await wrapper.vm.deleteQweet({ id: 'qweet-42', content: 'bye', liked: false })

      expect(mockCollection).toHaveBeenCalledWith('qweets')
      expect(mockDoc).toHaveBeenCalledWith('qweet-42')
      expect(mockDelete).toHaveBeenCalled()
    })
  })

  // ── toggleLiked ─────────────────────────────────────────────────────────────
  describe('toggleLiked', () => {
    it('calls update({ liked: true }) when qweet.liked is false', async () => {
      const wrapper = mountPageHome()
      await wrapper.vm.toggleLiked({ id: 'qweet-1', liked: false })
      expect(mockDoc).toHaveBeenCalledWith('qweet-1')
      expect(mockUpdate).toHaveBeenCalledWith({ liked: true })
    })

    it('calls update({ liked: false }) when qweet.liked is true', async () => {
      const wrapper = mountPageHome()
      await wrapper.vm.toggleLiked({ id: 'qweet-1', liked: true })
      expect(mockDoc).toHaveBeenCalledWith('qweet-1')
      expect(mockUpdate).toHaveBeenCalledWith({ liked: false })
    })
  })

  // ── onSnapshot changes ──────────────────────────────────────────────────────
  describe('onSnapshot', () => {
    it('adds a qweet to the array on "added" change', () => {
      const wrapper = mountPageHome()
      fireSnapshot([
        makeDocChange('added', { content: 'New post', date: 1000, liked: false }, 'id-1')
      ])
      expect(wrapper.vm.qweets).toHaveLength(1)
      expect(wrapper.vm.qweets[0]).toMatchObject({ id: 'id-1', content: 'New post', liked: false })
    })

    it('updates a qweet in the array on "modified" change', () => {
      const wrapper = mountPageHome()
      fireSnapshot([
        makeDocChange('added', { content: 'Original', date: 1000, liked: false }, 'id-2')
      ])
      fireSnapshot([
        makeDocChange('modified', { content: 'Updated', date: 1000, liked: true }, 'id-2')
      ])
      expect(wrapper.vm.qweets).toHaveLength(1)
      expect(wrapper.vm.qweets[0].content).toBe('Updated')
      expect(wrapper.vm.qweets[0].liked).toBe(true)
    })

    it('removes a qweet from the array on "removed" change', () => {
      const wrapper = mountPageHome()
      fireSnapshot([
        makeDocChange('added', { content: 'To be deleted', date: 1000, liked: false }, 'id-3')
      ])
      expect(wrapper.vm.qweets).toHaveLength(1)
      fireSnapshot([
        makeDocChange('removed', { content: 'To be deleted', date: 1000, liked: false }, 'id-3')
      ])
      expect(wrapper.vm.qweets).toHaveLength(0)
    })

    it('handles multiple "added" changes in one snapshot batch', () => {
      const wrapper = mountPageHome()
      fireSnapshot([
        makeDocChange('added', { content: 'Post A', date: 1000, liked: false }, 'id-a'),
        makeDocChange('added', { content: 'Post B', date: 2000, liked: false }, 'id-b')
      ])
      expect(wrapper.vm.qweets).toHaveLength(2)
    })
  })
})
