/**
 * Manual Jest mock for src/boot/firebase.js
 *
 * Returns a fake Firestore db with collection/add/delete/update/onSnapshot
 * stubs so PageHome.vue can be tested without a real Firebase connection.
 *
 * Usage: jest.mock('src/boot/firebase') in a test file, then import the
 * mock helpers via the named exports below to control stub behaviour.
 */

// Holds the onSnapshot callback registered by the component so tests can
// fire fake Firestore change events.
let _snapshotCallback = null

export function __getSnapshotCallback() {
  return _snapshotCallback
}

export function __resetMock() {
  _snapshotCallback = null
  mockAdd.mockClear()
  mockDelete.mockClear()
  mockUpdate.mockClear()
}

export const mockAdd = jest.fn(() => Promise.resolve({ id: 'new-doc-id' }))
export const mockDelete = jest.fn(() => Promise.resolve())
export const mockUpdate = jest.fn(() => Promise.resolve())

const mockDoc = jest.fn(() => ({
  delete: mockDelete,
  update: mockUpdate
}))

const mockOrderBy = jest.fn(() => ({
  onSnapshot: jest.fn((cb) => {
    _snapshotCallback = cb
    // Return an unsubscribe no-op
    return () => {}
  })
}))

const mockCollection = jest.fn(() => ({
  add: mockAdd,
  doc: mockDoc,
  orderBy: mockOrderBy
}))

const db = {
  collection: mockCollection
}

export default db
