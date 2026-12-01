import { useEffect, Suspense, lazy } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import BackgroundVideo from './components/BackgroundVideo'
import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/Home'
import { useVillageInfo } from './hooks/useVillageInfo'
import { LANGUAGES } from './i18n'

const AboutVillage = lazy(() => import('./pages/AboutVillage'))
const Attractions = lazy(() => import('./pages/Attractions'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Contacts = lazy(() => import('./pages/Contacts'))

const PAGE_KEYS = {
  '/': { suffix: 'home.titleSuffix', nav: null },
  '/za-seloto': { suffix: null, nav: 'nav.about' },
  '/zabelezhitelnosti': { suffix: null, nav: 'nav.attractions' },
  '/galeriya': { suffix: null, nav: 'nav.gallery' },
  '/kontakti': { suffix: null, nav: 'nav.contacts' },
}

function AnimatedRoutes() {
  const location = useLocation()
  const { t, i18n } = useTranslation()
  const { village } = useVillageInfo()

  // Start each new page at the top, unless the link points to an anchor.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    const info = PAGE_KEYS[location.pathname] || PAGE_KEYS['/']
    const title = info.nav
      ? `${t(info.nav)} — ${village}`
      : `${village} — ${t(info.suffix)}`
    document.title = title

    const description = t('meta.description')
    const setMeta = (selector, value) =>
      document.head.querySelector(selector)?.setAttribute('content', value)
    setMeta('meta[name="description"]', description)
    setMeta('meta[property="og:title"]', title)
    setMeta('meta[property="og:description"]', description)
    const language = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0]
    setMeta('meta[property="og:locale"]', language.ogLocale)
  }, [location.pathname, village, t, i18n.language])

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={null}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Home />
              </motion.div>
            }
          />
          <Route
            path="/za-seloto"
            element={<PageWrap><AboutVillage /></PageWrap>}
          />
          <Route
            path="/zabelezhitelnosti"
            element={<PageWrap><Attractions /></PageWrap>}
          />
          <Route path="/galeriya" element={<PageWrap><Gallery /></PageWrap>} />
          <Route path="/kontakti" element={<PageWrap><Contacts /></PageWrap>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  )
}

function PageWrap({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

function App() {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <div className="app">
      <BackgroundVideo />
      <Navbar />
      <main id="main-content" className="app__main">
        <ErrorBoundary t={t} resetKey={pathname}>
          <AnimatedRoutes />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  )
}

export default App
