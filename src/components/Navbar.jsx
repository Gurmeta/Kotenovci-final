import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSmartHeader } from '../hooks/useSmartHeader'
import { useVillageInfo } from '../hooks/useVillageInfo'
import LanguageSwitcher from './LanguageSwitcher'
import logo from '../assets/logo.png'

const LINKS = [
  { to: '/', key: 'home', end: true },
  { to: '/za-seloto', key: 'about' },
  { to: '/zabelezhitelnosti', key: 'attractions' },
  { to: '/galeriya', key: 'gallery' },
  { to: '/kontakti', key: 'contacts' },
]

export default function Navbar() {
  const { t } = useTranslation()
  const { village } = useVillageInfo()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const { scrolled, visible, headerRef } = useSmartHeader({ isOpen: open })

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Esc closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header
      ref={headerRef}
      className={[
        'navbar',
        scrolled ? 'navbar--scrolled' : '',
        visible ? '' : 'navbar--hidden',
      ].join(' ')}
    >
      <div className="navbar__inner">
        <NavLink to="/" className="navbar__brand" onClick={() => setOpen(false)}>
          <img
            src={logo}
            alt={t('navbar.brandAlt', { village })}
            className="navbar__logo"
          />
          <span>{village}</span>
        </NavLink>

        <button
          ref={toggleRef}
          className={`navbar__toggle ${open ? 'is-open' : ''}`}
          aria-label={t('navbar.menuLabel')}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__links ${open ? 'is-open' : ''}`}>
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'is-active' : ''}`
              }
              onClick={() => setOpen(false)}
            >
              {t(`nav.${link.key}`)}
            </NavLink>
          ))}
          <LanguageSwitcher className="navbar__lang" />
        </nav>

        {open && (
          <div
            className="navbar__backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
        )}
      </div>
    </header>
  )
}
