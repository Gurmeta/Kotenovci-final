import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getInitialLanguage } from './getInitialLanguage.js'

const STORAGE_KEY = 'kotenovci_lang'

function withNavigator(languages, language = languages[0]) {
  Object.defineProperty(window.navigator, 'languages', {
    value: languages,
    configurable: true,
  })
  Object.defineProperty(window.navigator, 'language', {
    value: language,
    configurable: true,
  })
}

describe('getInitialLanguage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns the stored language when supported', () => {
    localStorage.setItem(STORAGE_KEY, 'he')
    withNavigator(['bg', 'en'])
    expect(getInitialLanguage()).toBe('he')
  })

  it('falls back to the browser preference when nothing is stored', () => {
    withNavigator(['bg', 'en'])
    expect(getInitialLanguage()).toBe('bg')
    withNavigator(['he-IL', 'en-US'])
    expect(getInitialLanguage()).toBe('he')
  })

  it('falls back to the first navigator.language when languages is missing', () => {
    Object.defineProperty(window.navigator, 'languages', { value: [], configurable: true })
    withNavigator([], 'it')
    expect(getInitialLanguage()).toBe('it')
  })

  it('defaults to bg when nothing matches', () => {
    withNavigator(['fr', 'de'])
    expect(getInitialLanguage()).toBe('bg')
  })

  it('accepts a stored value with a region', () => {
    localStorage.setItem(STORAGE_KEY, 'he-IL')
    withNavigator(['bg'])
    expect(getInitialLanguage()).toBe('he')
  })

  it('ignores an unsupported stored value', () => {
    localStorage.setItem(STORAGE_KEY, 'zz')
    withNavigator(['bg', 'en'])
    expect(getInitialLanguage()).toBe('bg')
  })
})
