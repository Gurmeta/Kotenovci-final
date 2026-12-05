export const SITE_URL = 'https://gurmeta.github.io/Kotenovtsi/'

// One list for the document titles and for the HTML files written at build time.
export const ROUTES = [
  { path: '/', nav: null },
  { path: '/za-seloto', nav: 'nav.about' },
  { path: '/zabelezhitelnosti', nav: 'nav.attractions' },
  { path: '/galeriya', nav: 'nav.gallery' },
  { path: '/kontakti', nav: 'nav.contacts' },
]

export function findRoute(pathname) {
  return ROUTES.find((route) => route.path === pathname) || ROUTES[0]
}

export function pageTitle(route, t, village) {
  return route.nav
    ? `${t(route.nav)} — ${village}`
    : `${village} — ${t('home.titleSuffix')}`
}

export function pageUrl(route) {
  return SITE_URL + route.path.slice(1)
}
