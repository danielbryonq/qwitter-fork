/**
 * Tests for the qweet data-shape logic extracted from PageHome.vue's
 * addNewQweet method. No Firebase dependency — we just validate the
 * shape of the object that would be passed to db.collection('qweets').add().
 */

/**
 * Pure helper that mirrors the logic inside addNewQweet():
 *   let newQweet = {
 *     content: this.newQweetContent,
 *     date: Date.now(),
 *     liked: false
 *   }
 */
function buildNewQweet(content) {
  return {
    content,
    date: Date.now(),
    liked: false
  }
}

describe('qweet data shape', () => {
  it('has a content field matching the input', () => {
    const qweet = buildNewQweet('Hello world')
    expect(qweet.content).toBe('Hello world')
  })

  it('has liked defaulting to false', () => {
    const qweet = buildNewQweet('Some content')
    expect(qweet.liked).toBe(false)
  })

  it('has a date field that is a recent timestamp (number)', () => {
    const before = Date.now()
    const qweet = buildNewQweet('Timestamp test')
    const after = Date.now()
    expect(typeof qweet.date).toBe('number')
    expect(qweet.date).toBeGreaterThanOrEqual(before)
    expect(qweet.date).toBeLessThanOrEqual(after)
  })

  it('has exactly the three expected fields: content, date, liked', () => {
    const qweet = buildNewQweet('Field check')
    const keys = Object.keys(qweet).sort()
    expect(keys).toEqual(['content', 'date', 'liked'])
  })

  it('does not carry over an id field (Firestore assigns that)', () => {
    const qweet = buildNewQweet('No id yet')
    expect(qweet).not.toHaveProperty('id')
  })

  it('allows empty string content (validation is the callers responsibility)', () => {
    const qweet = buildNewQweet('')
    expect(qweet.content).toBe('')
    expect(qweet.liked).toBe(false)
  })

  it('toggling liked inverts the value', () => {
    const qweet = buildNewQweet('Toggle test')
    // Mirror the logic from toggleLiked: { liked: !qweet.liked }
    const updated = { ...qweet, liked: !qweet.liked }
    expect(updated.liked).toBe(true)
    // Toggle back
    const restored = { ...updated, liked: !updated.liked }
    expect(restored.liked).toBe(false)
  })
})
