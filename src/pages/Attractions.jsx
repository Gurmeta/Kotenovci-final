import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Check, ChevronDown, Copy, ExternalLink, MapPin } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import { useVillageInfo } from '../hooks/useVillageInfo'
import { ATTRACTIONS_META } from '../data/village'
import { GALLERY } from '../data/gallery'
import { copyText } from '../utils'

export default function Attractions() {
  const { t } = useTranslation()
  const { village } = useVillageInfo()
  const items = t('attractions.items', { returnObjects: true })

  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState({ 0: true })
  const [copiedId, setCopiedId] = useState(null)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const filterKeys = ['all', 'heritage', 'nature', 'culture']

  const enriched = items.map((item, idx) => ({
    ...item,
    idx,
    meta: ATTRACTIONS_META[idx] || {
      id: `item-${idx}`,
      category: 'nature',
      coords: '43.2872, 23.0718',
      galleryIndex: 0,
    },
  }))

  const visibleItems =
    filter === 'all'
      ? enriched
      : enriched.filter((entry) => entry.meta.category === filter)

  function toggleDetails(idx) {
    setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  async function handleCopyCoords(id, coords) {
    if (!(await copyText(coords))) return
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    setCopiedId(id)
    copyTimerRef.current = setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current))
    }, 2000)
  }

  return (
    <section className="section page-section">
      <div className="container">
        <Reveal>
          <h1 className="page-title">{t('attractions.title')}</h1>
          <p className="section__lead">
            {t('attractions.lead', { village })}
          </p>
          <p className="editorial-note">{t('gallery.illustrativeNotice')}</p>
        </Reveal>

        <div className="filter-bar">
          <div className="seg-tabs seg-tabs--wrap" role="tablist" aria-label={t('attractions.title')}>
            {filterKeys.map((key) => {
              const selected = filter === key
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`seg-tab ${selected ? 'is-active' : ''}`}
                  onClick={() => setFilter(key)}
                >
                  {t(`attractions.filters.${key}`)}
                </button>
              )
            })}
          </div>
          <span className="filter-bar__count">
            {t('attractions.countLabel', {
              shown: visibleItems.length,
              total: enriched.length,
            })}
          </span>
        </div>

        <motion.div layout className="grid grid--2 attractions-grid">
          <AnimatePresence mode="popLayout">
            {visibleItems.map((entry) => {
              const { idx, meta } = entry
              const photo = GALLERY[meta.galleryIndex] || GALLERY[0]
              const isFeatured = filter === 'all' && idx === 0
              const isOpen = Boolean(expanded[idx])
              const isCopied = copiedId === meta.id

              return (
                <motion.article
                  layout
                  key={entry.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className={`card attraction-card ${isFeatured ? 'card--featured attraction-card--featured' : ''}`}
                >
                  <div className="attraction-card__media">
                    <img
                      src={photo.src}
                      alt={entry.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="attraction-card__content">
                    <div className="attraction-card__kicker">
                      <span className="card__index">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.season}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t('gallery.illustrationLabel')}</span>
                    </div>

                    <h3>{entry.title}</h3>
                    <p>{entry.text}</p>

                    {entry.citation && (
                      <a
                        className="card__source"
                        href={entry.citationUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>
                          {t('attractions.sourceLabel')}: {entry.citation}
                        </span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}

                    <div className="attraction-card__actions">
                      <button
                        type="button"
                        className="attraction-action"
                        aria-expanded={isOpen}
                        onClick={() => toggleDetails(idx)}
                      >
                        <span>
                          {isOpen
                            ? t('attractions.detailsHide')
                            : t('attractions.detailsShow')}
                        </span>
                        <ChevronDown
                          size={15}
                          className={`attraction-action__chevron ${isOpen ? 'is-open' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        className="attraction-action"
                        onClick={() => handleCopyCoords(meta.id, meta.coords)}
                      >
                        {isCopied ? (
                          <Check size={14} aria-hidden="true" />
                        ) : (
                          <Copy size={14} aria-hidden="true" />
                        )}
                        <span>
                          {isCopied
                            ? t('attractions.copied')
                            : t('attractions.copyCoords')}
                        </span>
                      </button>

                      <Link to={`/kontakti?focus=${meta.id}#map`} className="attraction-action">
                        <MapPin size={14} aria-hidden="true" />
                        <span>{t('attractions.viewOnMap')}</span>
                      </Link>
                    </div>

                    {isOpen && (
                      <div className="attraction-card__drawer">
                        <p>{entry.tip}</p>
                        <p className="attraction-card__coords tabular-nums">
                          GPS: {meta.coords}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
