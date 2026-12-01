import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight, Compass, SunMedium } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import ScrollZoomVideo from '../components/ScrollZoomVideo'
import Reveal from '../components/Reveal'
import { useVillageInfo } from '../hooks/useVillageInfo'
import { VILLAGE } from '../data/village'
import { GALLERY } from '../data/gallery'

const EXPLORER_PHOTOS = {
  heritage: GALLERY[1],
  nature: GALLERY[0],
  culture: GALLERY[3],
}

export default function Home() {
  const { t } = useTranslation()
  const { village } = useVillageInfo()

  const highlights = t('home.highlights', {
    returnObjects: true,
    village,
    elevation: VILLAGE.elevation,
  })
  const explorerTabs = t('home.explorer.tabs', { returnObjects: true })
  const seasonItems = t('home.seasons.items', { returnObjects: true })
  const galleryPhotos = t('gallery.photos', { returnObjects: true })

  const [activeTabId, setActiveTabId] = useState(explorerTabs[0]?.id || 'heritage')
  const [activeSeasonId, setActiveSeasonId] = useState(seasonItems[0]?.id || 'spring')

  const activeTab = explorerTabs.find((tab) => tab.id === activeTabId) || explorerTabs[0]
  const activeSeason = seasonItems.find((item) => item.id === activeSeasonId) || seasonItems[0]
  const activePhoto = EXPLORER_PHOTOS[activeTab?.id] || GALLERY[0]

  const previewIndices = [0, 1, 5]

  return (
    <>
      <ScrollZoomVideo />

      <section id="overview" className="section section--first">
        <div className="container">
          <Reveal>
            <h2 className="section__title">
              {t('home.whyVisit.title', { village })}
            </h2>
            <p className="section__lead">
              {t('home.whyVisit.lead', {
                distanceBerkovitsa: VILLAGE.distanceToBerkovitsa,
                distanceSofia: VILLAGE.distanceToSofia,
              })}
            </p>
          </Reveal>

          <div className="grid grid--3">
            {highlights.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.06} className="card">
                <span className="card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.12}>
            <dl className="facts">
              <div className="fact">
                <dd className="fact__value">{VILLAGE.population}</dd>
                <dt className="fact__label">{t('home.facts.population')}</dt>
              </div>
              <div className="fact">
                <dd className="fact__value">
                  {t('home.facts.metersValue', { value: VILLAGE.elevation })}
                </dd>
                <dt className="fact__label">{t('home.facts.elevation')}</dt>
              </div>
              <div className="fact">
                <dd className="fact__value">
                  {t('home.facts.kmValue', {
                    value: VILLAGE.distanceToBerkovitsa,
                  })}
                </dd>
                <dt className="fact__label">
                  {t('home.facts.toBerkovitsa')}
                </dt>
              </div>
              <div className="fact">
                <dd className="fact__value">
                  {t('home.facts.kmValue', { value: VILLAGE.distanceToSofia })}
                </dd>
                <dt className="fact__label">{t('home.facts.toSofia')}</dt>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <Reveal>
            <h2 className="section__title">
              {t('home.explorer.title', { village })}
            </h2>
            <p className="section__lead">{t('home.explorer.lead')}</p>
          </Reveal>

          <div className="seg-tabs" role="tablist" aria-label={t('home.explorer.title', { village })}>
            {explorerTabs.map((tab) => {
              const selected = tab.id === activeTab?.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`seg-tab ${selected ? 'is-active' : ''}`}
                  onClick={() => setActiveTabId(tab.id)}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {activeTab && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="explorer-panel"
              >
                <div className="explorer-panel__media">
                  <img
                    src={activePhoto.src}
                    alt={activeTab.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="explorer-panel__body">
                  <div className="explorer-panel__meta">
                    <Compass size={16} aria-hidden="true" />
                    <span>{activeTab.statLabel}</span>
                    <span aria-hidden="true">·</span>
                    <strong className="tabular-nums">{activeTab.statValue}</strong>
                    <span aria-hidden="true">·</span>
                    <span>{t('gallery.illustrationLabel')}</span>
                  </div>
                  <h3>{activeTab.title}</h3>
                  <p>{activeTab.text}</p>
                  <Link to={activeTab.ctaTo} className="button">
                    <span>{activeTab.ctaLabel}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <h2 className="section__title">{t('home.seasons.title')}</h2>
            <p className="section__lead">{t('home.seasons.lead')}</p>
          </Reveal>

          <div className="season-card">
            <div className="seg-tabs seg-tabs--compact" role="tablist" aria-label={t('home.seasons.title')}>
              {seasonItems.map((item) => {
                const selected = item.id === activeSeason?.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`seg-tab ${selected ? 'is-active' : ''}`}
                    onClick={() => setActiveSeasonId(item.id)}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            {activeSeason && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSeason.id}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="season-card__content"
                >
                  <div className="season-card__headline">
                    <SunMedium size={20} aria-hidden="true" />
                    <h3>{activeSeason.headline}</h3>
                  </div>
                  <p>{activeSeason.summary}</p>
                  <p className="season-card__tip">{activeSeason.tip}</p>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <Reveal>
            <h2 className="section__title">{t('home.galleryPreview.title')}</h2>
            <p className="section__lead">{t('home.galleryPreview.lead', { village })}</p>
            <p className="editorial-note">{t('gallery.illustrativeNotice')}</p>
          </Reveal>

          <div className="gallery-grid gallery-grid--preview">
            {previewIndices.map((idx) => {
              const photo = GALLERY[idx]
              const caption = galleryPhotos[idx]
              return (
                <Link key={photo.id} to="/galeriya" className="gallery-item gallery-item--link">
                  <img
                    src={photo.src}
                    alt={caption}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <div className="gallery-item__scrim" aria-hidden="true" />
                  <span className="gallery-item__caption">
                    <span className="gallery-item__index tabular-nums">
                      {String(idx + 1).padStart(2, '0')} · {t('gallery.illustrationLabel')}
                    </span>
                    <span>{caption}</span>
                  </span>
                </Link>
              )
            })}
          </div>

          <div className="button-row">
            <Link to="/galeriya" className="button">
              <span>{t('home.galleryPreview.ctaLabel')}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/kontakti" className="button button--ghost">
              {t('nav.contacts')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
