import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Expand, Mountain, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import { useVillageInfo } from '../hooks/useVillageInfo'
import { GALLERY } from '../data/gallery'

export default function Gallery() {
  const { t } = useTranslation()
  const { village } = useVillageInfo()
  const photos = t('gallery.photos', { returnObjects: true })
  const descriptions = t('gallery.descriptions', { returnObjects: true })

  const [filter, setFilter] = useState('all')
  const [activeIndex, setActiveIndex] = useState(null)
  const [failedImages, setFailedImages] = useState({})
  const openerRef = useRef(null)
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const isOpen = activeIndex !== null

  const items = photos.map((caption, i) => ({
    index: i,
    caption,
    description: descriptions[i] || '',
    ...GALLERY[i],
  }))

  const visibleItems =
    filter === 'all'
      ? items
      : items.filter((item) => item.category === filter)

  const activeItem = activeIndex !== null ? items[activeIndex] : null

  // Focus moves into the dialog and goes back to its picture on close.
  useEffect(() => {
    if (!isOpen) return
    closeRef.current?.focus()
    return () => openerRef.current?.focus({ preventScroll: true })
  }, [isOpen])

  useEffect(() => {
    if (activeIndex === null) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(e) {
      if (e.key === 'Escape') setActiveIndex(null)
      if (e.key === 'Tab') {
        const buttons = [...(panelRef.current?.querySelectorAll('button') || [])]
        if (!buttons.length) return
        const step = e.shiftKey ? -1 : 1
        const next = buttons.indexOf(document.activeElement) + step
        e.preventDefault()
        buttons[(next + buttons.length) % buttons.length].focus()
      }
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % items.length)
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, items.length])

  return (
    <section className="section page-section">
      <div className="container">
        <Reveal>
          <h1 className="page-title">{t('gallery.title')}</h1>
          <p className="section__lead">{t('gallery.lead', { village })}</p>
          <p className="editorial-note">{t('gallery.illustrativeNotice')}</p>
        </Reveal>

        <div className="filter-bar filter-bar--center">
          <div className="seg-tabs seg-tabs--wrap" role="tablist" aria-label={t('gallery.title')}>
            {['all', 'nature', 'heritage'].map((key) => {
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
                  {t(`gallery.filters.${key}`)}
                </button>
              )
            })}
          </div>
        </div>

        <motion.div layout className="gallery-grid">
          {visibleItems.map((item) => {
            const showImage = Boolean(item.src) && !failedImages[item.index]
            return (
              <motion.figure
                layout
                key={item.id || item.caption}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="gallery-item"
              >
                <button
                  type="button"
                  className="gallery-item__trigger"
                  aria-label={t('gallery.openPhoto', { title: item.caption })}
                  onClick={(e) => {
                    openerRef.current = e.currentTarget
                    setActiveIndex(item.index)
                  }}
                >
                  {showImage ? (
                    <img
                      src={item.src}
                      alt={item.caption}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.index]: true }))
                      }
                    />
                  ) : (
                    <span className="gallery-item__motif" aria-hidden="true">
                      <Mountain size={28} strokeWidth={1.4} />
                    </span>
                  )}
                  <div className="gallery-item__scrim" aria-hidden="true" />
                  <span className="gallery-item__expand" aria-hidden="true">
                    <Expand size={15} />
                  </span>
                  <figcaption className="gallery-item__caption">
                    <span className="gallery-item__index tabular-nums">
                      {String(item.index + 1).padStart(2, '0')} · {t('gallery.illustrationLabel')}
                    </span>
                    <span>{item.caption}</span>
                  </figcaption>
                </button>
              </motion.figure>
            )
          })}
        </motion.div>
      </div>

      <AnimatePresence>
        {activeItem && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveIndex(null)}
          >
            <motion.div
              ref={panelRef}
              className="lightbox__panel"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                ref={closeRef}
                type="button"
                className="lightbox__close"
                aria-label={t('gallery.lightboxClose')}
                onClick={() => setActiveIndex(null)}
              >
                <X size={20} aria-hidden="true" />
              </button>

              <div className="lightbox__media">
                <img
                  src={activeItem.src}
                  alt={activeItem.caption}
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--prev"
                  aria-label={t('gallery.lightboxPrev')}
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
                  }
                >
                  <ChevronLeft size={22} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--next"
                  aria-label={t('gallery.lightboxNext')}
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % items.length)
                  }
                >
                  <ChevronRight size={22} aria-hidden="true" />
                </button>
              </div>

              <div className="lightbox__info">
                <span className="lightbox__counter tabular-nums">
                  {String(activeItem.index + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')} · {t('gallery.illustrationDetail')}
                </span>
                <h2>{activeItem.caption}</h2>
                <p>{activeItem.description}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
