// Flag SVGs are loaded lazily: the switcher fetches the current one right away
// and the rest the first time the menu is opened.
const flagImports = {
  bg: () => import('flag-icons/flags/4x3/bg.svg?url').then((m) => m.default),
  en: () => import('flag-icons/flags/4x3/gb.svg?url').then((m) => m.default),
  he: () => import('flag-icons/flags/4x3/il.svg?url').then((m) => m.default),
  it: () => import('flag-icons/flags/4x3/it.svg?url').then((m) => m.default),
}

export const LANGUAGES = [
  { code: 'bg', label: 'Български', loadFlag: flagImports.bg, ogLocale: 'bg_BG', dir: 'ltr' },
  { code: 'en', label: 'English', loadFlag: flagImports.en, ogLocale: 'en_US', dir: 'ltr' },
  { code: 'he', label: 'עברית', loadFlag: flagImports.he, ogLocale: 'he_IL', dir: 'rtl' },
  { code: 'it', label: 'Italiano', loadFlag: flagImports.it, ogLocale: 'it_IT', dir: 'ltr' },
]
