import { renderHook, act, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSmartHeader } from './useSmartHeader'

// Helper that captures the latest scroll and focus event handler so tests
// can fire them without juggling real DOM events.
function setupListeners() {
  const listeners = new Map()
  const originalAdd = window.addEventListener.bind(window)
  const originalRemove = window.removeEventListener.bind(window)
  window.addEventListener = vi.fn((name, fn) => {
    if (!listeners.has(name)) listeners.set(name, new Set())
    listeners.get(name).add(fn)
  })
  window.removeEventListener = vi.fn((name, fn) => {
    listeners.get(name)?.delete(fn)
  })
  return {
    fire(name, event = {}) {
      for (const fn of listeners.get(name) ?? []) fn(event)
    },
    restore() {
      window.addEventListener = originalAdd
      window.removeEventListener = originalRemove
    },
  }
}

describe('useSmartHeader', () => {
  let listeners

  beforeEach(() => {
    listeners = setupListeners()
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    listeners.restore()
    vi.useRealTimers()
  })

  it('starts visible at the top of the page', () => {
    const { result } = renderHook(() => useSmartHeader())
    expect(result.current.visible).toBe(true)
    expect(result.current.scrolled).toBe(false)
  })

  it('hides after the delay when scrolling down past the threshold', () => {
    const { result } = renderHook(() => useSmartHeader())
    window.scrollY = 200
    act(() => listeners.fire('scroll'))
    expect(result.current.visible).toBe(true)
    act(() => {
      vi.advanceTimersByTime(2200)
    })
    expect(result.current.visible).toBe(false)
  })

  it('stays visible when the menu is open', () => {
    const { result, rerender } = renderHook(
      ({ open }) => useSmartHeader({ isOpen: open }),
      { initialProps: { open: true } },
    )
    window.scrollY = 200
    act(() => listeners.fire('scroll'))
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.visible).toBe(true)
    rerender({ open: false })
  })

  it('reveals when the mouse moves near the top', () => {
    const { result } = renderHook(() => useSmartHeader())
    window.scrollY = 1000
    act(() => listeners.fire('scroll'))
    act(() => vi.advanceTimersByTime(3000))
    expect(result.current.visible).toBe(false)

    act(() =>
      listeners.fire('mousemove', { clientY: 20 }),
    )
    expect(result.current.visible).toBe(true)
  })
})
