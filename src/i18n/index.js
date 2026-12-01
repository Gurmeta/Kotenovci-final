import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import bg from './locales/bg.json'
import en from './locales/en.json'
import he from './locales/he.json'
import it from './locales/it.json'
import { LANGUAGES } from './languages.js'
import { getInitialLanguage } from './getInitialLanguage.js'
import { DEFAULT_LANGUAGE, STORAGE_KEY } from './config.js'

export { LANGUAGES }

export function applyDocumentDirection(lang) {
  const meta = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0]
  document.documentElement.lang = meta.code
  document.documentElement.dir = meta.dir
}

export function setLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // storage unavailable (private mode, blocked) — language still switches for this session
  }
  i18n.changeLanguage(lang)
  applyDocumentDirection(lang)
}

const initialLanguage = getInitialLanguage()

i18n.use(initReactI18next).init({
  resources: {
    bg: { translation: bg },
    en: { translation: en },
    he: { translation: he },
    it: { translation: it },
  },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
})

applyDocumentDirection(initialLanguage)

export default i18n
