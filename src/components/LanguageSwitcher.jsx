import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES, setLanguage } from '../i18n'

export default function LanguageSwitcher({ className = '' }) {
  const { i18n, t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [flags, setFlags] = useState({})
  const rootRef = useRef(null)
  const current = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0]

  // The toggle needs the current flag at once; the others wait for the menu.
  useEffect(() => {
    let cancelled = false
    const wanted = open ? LANGUAGES : [current]
    Promise.all(wanted.map(async (l) => [l.code, await l.loadFlag()]))
      .then((entries) => {
        if (!cancelled) {
          setFlags((prev) => ({ ...prev, ...Object.fromEntries(entries) }))
        }
      })
      .catch(() => {
        // a flag that fails to load keeps its placeholder; labels still work
      })
    return () => {
      cancelled = true
    }
  }, [open, current])

  useEffect(() => {
    function onClickOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  function choose(code) {
    setLanguage(code)
    setOpen(false)
  }

  return (
    <div className={`lang-switch ${className}`} ref={rootRef}>
      <button
        type="button"
        className="lang-switch__toggle"
        aria-label={t('languageSwitcher.label')}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {flags[current.code] ? (
          <img src={flags[current.code]} alt="" className="lang-switch__flag" />
        ) : (
          <span className="lang-switch__flag lang-switch__flag--placeholder" aria-hidden="true" />
        )}
      </button>

      {open && (
        <ul className="lang-switch__menu" role="menu">
          {LANGUAGES.map((lang) => (
            <li key={lang.code} role="none">
              <button
                type="button"
                role="menuitem"
                className={`lang-switch__option ${
                  lang.code === current.code ? 'is-active' : ''
                }`}
                aria-current={lang.code === current.code || undefined}
                onClick={() => choose(lang.code)}
              >
                {flags[lang.code] ? (
                  <img src={flags[lang.code]} alt="" className="lang-switch__flag" />
                ) : (
                  <span className="lang-switch__flag lang-switch__flag--placeholder" aria-hidden="true" />
                )}
                <span>{lang.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
