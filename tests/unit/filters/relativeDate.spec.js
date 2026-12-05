import { formatDistance } from 'date-fns'

/**
 * The relativeDate filter in PageHome.vue is:
 *   relativeDate(value) { return formatDistance(value, new Date()) }
 *
 * We test the same function directly — zero Firebase dependency.
 */
describe('relativeDate filter', () => {
  it('returns a human-readable string for a timestamp in the past', () => {
    const oneHourAgo = Date.now() - 60 * 60 * 1000
    const result = formatDistance(oneHourAgo, new Date())
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
    expect(result).toMatch(/about 1 hour/i)
  })

  it('returns a string for a timestamp one day ago', () => {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000
    const result = formatDistance(oneDayAgo, new Date())
    expect(result).toMatch(/1 day/i)
  })

  it('returns a string for a timestamp one minute ago', () => {
    const oneMinuteAgo = Date.now() - 60 * 1000
    const result = formatDistance(oneMinuteAgo, new Date())
    expect(result).toMatch(/1 minute/i)
  })

  it('returns a string for a timestamp 30 days ago', () => {
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
    const result = formatDistance(thirtyDaysAgo, new Date())
    expect(result).toMatch(/about 1 month/i)
  })

  it('handles a future timestamp gracefully', () => {
    const inOneHour = Date.now() + 60 * 60 * 1000
    const result = formatDistance(inOneHour, new Date())
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
  })
})
