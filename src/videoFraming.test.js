import { describe, expect, it } from 'vitest'
import { framingAt } from './videoFraming'

describe('framingAt', () => {
  it('keeps the centre until the flags appear', () => {
    expect(framingAt(0)).toBe(50)
    expect(framingAt(5)).toBe(50)
  })

  it('shows the Bulgarian flag and then the village flag', () => {
    expect(framingAt(10.5)).toBe(28)
    expect(framingAt(13.5)).toBe(80)
  })

  it('ends where it starts, so the loop does not jump', () => {
    expect(framingAt(14.97)).toBe(framingAt(0))
  })

  it('moves without sudden steps', () => {
    const frame = 1 / 30
    for (let time = 0; time < 15; time += frame) {
      expect(Math.abs(framingAt(time + frame) - framingAt(time))).toBeLessThan(3)
    }
  })

  it('stays within the picture for any time', () => {
    expect(framingAt(-1)).toBe(50)
    expect(framingAt(100)).toBe(50)
  })
})
