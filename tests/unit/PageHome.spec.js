import { shallowMount } from '@vue/test-utils'
import { formatDistance } from 'date-fns'

// ── Firebase mock ──────────────────────────────────────────────────────────────
// jest.mock() is hoisted to the top of the file. The factory function must be
// self-contained (no references to variables declared in the outer scope).
jest.mock('src/boot/firebase', () => {
  const mockUpdate = jest.fn(() => Promise.resolve())
  const mockDelete = jest.fn(() => Promise.resolve())
  const mockAdd = jest.fn(() => Promise.resolve({ id: 'new-id' }))
  const mockOnSnapshot = jest.fn(() => jest.fn())
  const mockDoc = jest.fn(() => ({ delete: mockDelete, update: mockUpdate }))
  const mockOrderBy = jest.fn(() => ({ onSnapshot: mockOnSnapshot }))
  const mockCollection = jest.fn(() => ({
    add: mockAdd,
    doc: mockDoc,
    orderBy: mockOrderBy
  }))
  return {
    __esModule: true,
    default: { collection: mockCollection }
  }
})

import db from 'src/boot/firebase'
import PageHome from 'src/pages/PageHome.vue'

// ── Helpers ────────────────────────────────────────────────────────────────────

function mountPageHome (overrides = {}) {
  return shallowMount(PageHome, {
    stubs: {
      'q-page': { template: '<div class="q-page"><slot /></div>' },
      'q-scroll-area': { template: '<div class="q-scroll-area"><slot /></div>' },
      'q-input': {
        template: '<input :value="value" @input="$emit(\'input\', $event.target.value)" />',
        props: ['value']
      },
      'q-btn': {
        template: '<button :disabled="disable" @click="$emit(\'click\')"><slot /></button>',
        props: ['disable', 'color', 'icon', 'size', 'flat', 'round', 'rounded', 'unelevated', 'noCaps']
      },
      'q-separator': { template: '<hr />' },
      'q-list': { template: '<ul><slot /></ul>' },
      'q-item': { template: '<li><slot /></li>' },
      'q-item-section': { template: '<div><slot /></div>' },
      'q-item-label': { template: '<span><slot /></span>' },
      'q-avatar': { template: '<div class="q-avatar"><slot /></div>' },
      TransitionGroup: { template: '<div><slot /></div>' },
      'transition-group': { template: '<div><slot /></div>' }
    },
    ...overrides
  })
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('PageHome.vue', () => {
  let collectionResult

  beforeEach(() => {
    jest.clearAllMocks()
    // After clearAllMocks, re-wire the internal chain so methods still work
    collectionResult = db.collection.mock
      ? (() => {
          const mockUpdate = jest.fn(() => Promise.resolve())
          const mockDelete = jest.fn(() => Promise.resolve())
          const mockAdd = jest.fn(() => Promise.resolve({ id: 'new-id' }))
          const mockOnSnapshot = jest.fn(() => jest.fn())
          const mockDoc = jest.fn(() => ({ delete: mockDelete, update: mockUpdate }))
          const mockOrderBy = jest.fn(() => ({ onSnapshot: mockOnSnapshot }))
          db.collection.mockReturnValue({
            add: mockAdd,
            doc: mockDoc,
            orderBy: mockOrderBy
          })
          return { mockAdd, mockDelete, mockUpdate, mockOnSnapshot, mockDoc, mockOrderBy }
        })()
      : null
  })

  describe('component setup', () => {
    it('renders without crashing', () => {
      const wrapper = mountPageHome()
      expect(wrapper.exists()).toBe(true)
      wrapper.destroy()
    })

    it('has the correct component name', () => {
      const wrapper = mountPageHome()
      expect(wrapper.vm.$options.name).toBe('PageHome')
      wrapper.destroy()
    })

    it('initialises newQweetContent as an empty string', () => {
      const wrapper = mountPageHome()
      expect(wrapper.vm.newQweetContent).toBe('')
      wrapper.destroy()
    })

    it('initialises qweets as an empty array', () => {
      const wrapper = mountPageHome()
      expect(Array.isArray(wrapper.vm.qweets)).toBe(true)
      expect(wrapper.vm.qweets.length).toBe(0)
      wrapper.destroy()
    })
  })

  describe('mounted() – Firestore listener', () => {
    it('subscribes to the qweets collection ordered by date on mount', () => {
      mountPageHome()
      expect(db.collection).toHaveBeenCalledWith('qweets')
      expect(collectionResult.mockOrderBy).toHaveBeenCalledWith('date')
      expect(collectionResult.mockOnSnapshot).toHaveBeenCalled()
    })

    it('adds a new qweet to the front when change type is "added"', () => {
      collectionResult.mockOnSnapshot.mockImplementation(cb => {
        cb({
          docChanges: () => [
            {
              type: 'added',
              doc: {
                id: 'abc123',
                data: () => ({ content: 'Hello world', date: 1000, liked: false })
              }
            }
          ]
        })
        return jest.fn()
      })

      const wrapper = mountPageHome()
      expect(wrapper.vm.qweets.length).toBe(1)
      expect(wrapper.vm.qweets[0].id).toBe('abc123')
      expect(wrapper.vm.qweets[0].content).toBe('Hello world')
      wrapper.destroy()
    })

    it('updates an existing qweet in-place when change type is "modified"', () => {
      collectionResult.mockOnSnapshot.mockImplementation(cb => {
        cb({
          docChanges: () => [
            {
              type: 'added',
              doc: { id: 'q1', data: () => ({ content: 'Original', date: 1000, liked: false }) }
            }
          ]
        })
        return jest.fn()
      })

      const wrapper = mountPageHome()
      expect(wrapper.vm.qweets[0].content).toBe('Original')

      const snapshotCb = collectionResult.mockOnSnapshot.mock.calls[0][0]
      snapshotCb({
        docChanges: () => [
          {
            type: 'modified',
            doc: { id: 'q1', data: () => ({ content: 'Updated', date: 1000, liked: true }) }
          }
        ]
      })

      expect(wrapper.vm.qweets[0].content).toBe('Updated')
      expect(wrapper.vm.qweets[0].liked).toBe(true)
      wrapper.destroy()
    })

    it('removes a qweet from the list when change type is "removed"', () => {
      collectionResult.mockOnSnapshot.mockImplementation(cb => {
        cb({
          docChanges: () => [
            {
              type: 'added',
              doc: { id: 'q1', data: () => ({ content: 'To be removed', date: 1000, liked: false }) }
            }
          ]
        })
        return jest.fn()
      })

      const wrapper = mountPageHome()
      expect(wrapper.vm.qweets.length).toBe(1)

      const snapshotCb = collectionResult.mockOnSnapshot.mock.calls[0][0]
      snapshotCb({
        docChanges: () => [
          {
            type: 'removed',
            doc: { id: 'q1', data: () => ({ content: 'To be removed', date: 1000, liked: false }) }
          }
        ]
      })

      expect(wrapper.vm.qweets.length).toBe(0)
      wrapper.destroy()
    })
  })

  describe('addNewQweet()', () => {
    it('calls db.collection("qweets").add() with the correct shape', () => {
      const wrapper = mountPageHome()
      wrapper.vm.newQweetContent = 'Test qweet'
      wrapper.vm.addNewQweet()

      expect(db.collection).toHaveBeenCalledWith('qweets')
      expect(collectionResult.mockAdd).toHaveBeenCalledWith(
        expect.objectContaining({
          content: 'Test qweet',
          liked: false
        })
      )
      wrapper.destroy()
    })

    it('includes a numeric date timestamp', () => {
      const before = Date.now()
      const wrapper = mountPageHome()
      wrapper.vm.newQweetContent = 'Timestamp test'
      wrapper.vm.addNewQweet()
      const after = Date.now()

      const addedWith = collectionResult.mockAdd.mock.calls[0][0]
      expect(addedWith.date).toBeGreaterThanOrEqual(before)
      expect(addedWith.date).toBeLessThanOrEqual(after)
      wrapper.destroy()
    })

    it('clears newQweetContent after adding', () => {
      const wrapper = mountPageHome()
      wrapper.vm.newQweetContent = 'Some content'
      wrapper.vm.addNewQweet()
      expect(wrapper.vm.newQweetContent).toBe('')
      wrapper.destroy()
    })
  })

  describe('deleteQweet()', () => {
    it('calls db.collection("qweets").doc(id).delete()', () => {
      const wrapper = mountPageHome()
      const qweet = { id: 'del-id', content: 'bye', date: 1000, liked: false }
      wrapper.vm.deleteQweet(qweet)

      expect(db.collection).toHaveBeenCalledWith('qweets')
      expect(collectionResult.mockDoc).toHaveBeenCalledWith('del-id')
      expect(collectionResult.mockDelete).toHaveBeenCalled()
      wrapper.destroy()
    })
  })

  describe('toggleLiked()', () => {
    it('calls db.collection("qweets").doc(id).update() with toggled liked value', () => {
      const wrapper = mountPageHome()
      const qweet = { id: 'like-id', content: 'hi', date: 1000, liked: false }
      wrapper.vm.toggleLiked(qweet)

      expect(db.collection).toHaveBeenCalledWith('qweets')
      expect(collectionResult.mockDoc).toHaveBeenCalledWith('like-id')
      expect(collectionResult.mockUpdate).toHaveBeenCalledWith({ liked: true })
      wrapper.destroy()
    })

    it('toggles liked from true to false', () => {
      const wrapper = mountPageHome()
      const qweet = { id: 'like-id', content: 'hi', date: 1000, liked: true }
      wrapper.vm.toggleLiked(qweet)
      expect(collectionResult.mockUpdate).toHaveBeenCalledWith({ liked: false })
      wrapper.destroy()
    })
  })

  describe('relativeDate filter', () => {
    // Use a fixed system time so both the filter's `new Date()` and the
    // test's `new Date()` resolve to identical values, making the
    // formatDistance comparison deterministic.
    const FROZEN_NOW = new Date('2021-01-26T12:00:00.000Z').getTime()

    beforeEach(() => {
      jest.useFakeTimers()
      jest.setSystemTime(FROZEN_NOW)
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('is defined on the component', () => {
      const wrapper = mountPageHome()
      expect(wrapper.vm.$options.filters.relativeDate).toBeInstanceOf(Function)
      wrapper.destroy()
    })

    it('returns a human-readable relative date string', () => {
      const wrapper = mountPageHome()
      const filter = wrapper.vm.$options.filters.relativeDate
      // 1 minute before frozen now
      const past = FROZEN_NOW - 60 * 1000
      const result = filter(past)
      expect(typeof result).toBe('string')
      expect(result.length).toBeGreaterThan(0)
      wrapper.destroy()
    })

    it('matches the output of date-fns formatDistance for a fixed timestamp', () => {
      const wrapper = mountPageHome()
      const filter = wrapper.vm.$options.filters.relativeDate
      // 2 hours before frozen now — both filter and test use the same frozen Date
      const timestamp = FROZEN_NOW - 2 * 60 * 60 * 1000
      const expected = formatDistance(timestamp, new Date(FROZEN_NOW))
      expect(filter(timestamp)).toBe(expected)
      wrapper.destroy()
    })
  })
})
