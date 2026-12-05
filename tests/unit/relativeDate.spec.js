import relativeDate from 'src/utils/relativeDate'

describe('relativeDate utility', () => {
  it('returns a non-empty string for any timestamp', () => {
    const result = relativeDate(Date.now())
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
  })

  it('returns "less than a minute" for Date.now()', () => {
    const result = relativeDate(Date.now())
    expect(result).toMatch(/less than a minute/i)
  })

  it('returns a string containing "minute" for a timestamp ~5 minutes ago', () => {
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
    const result = relativeDate(fiveMinutesAgo)
    expect(result).toMatch(/minute/i)
  })

  it('returns a string containing "hour" for a timestamp ~2 hours ago', () => {
    const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000
    const result = relativeDate(twoHoursAgo)
    expect(result).toMatch(/hour/i)
  })

  it('returns a string containing "day" for a timestamp ~3 days ago', () => {
    const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000
    const result = relativeDate(threeDaysAgo)
    expect(result).toMatch(/day/i)
  })

  it('returns a string containing "month" for a timestamp ~2 months ago', () => {
    const twoMonthsAgo = Date.now() - 60 * 24 * 60 * 60 * 1000
    const result = relativeDate(twoMonthsAgo)
    expect(result).toMatch(/month/i)
  })
})
