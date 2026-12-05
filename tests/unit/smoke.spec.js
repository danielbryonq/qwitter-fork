// Smoke test — verifies the Jest pipeline is wired up correctly.
describe('Jest pipeline', () => {
  it('runs a basic assertion', () => {
    expect(true).toBe(true)
  })

  it('can do arithmetic', () => {
    expect(1 + 1).toBe(2)
  })
})
