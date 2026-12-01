import { LANGUAGES } from './languages.js'
import { DEFAULT_LANGUAGE, STORAGE_KEY } from './config.js'

// Reduces a tag such as "he-IL" to its language and drops unsupported ones.
function toSupported(tag) {
  const code = tag?.slice(0, 2).toLowerCase()
  return LANGUAGES.some((l) => l.code === code) ? code : undefined
}

function readStoredLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function getInitialLanguage() {
  const browser = navigator.languages?.length ? navigator.languages : [navigator.language]
  const match = [readStoredLanguage(), ...browser].map(toSupported).find(Boolean)
  return match || DEFAULT_LANGUAGE
}
