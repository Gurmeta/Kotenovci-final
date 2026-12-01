import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BookOpen, Clock } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import { useVillageInfo } from '../hooks/useVillageInfo'
import { VILLAGE } from '../data/village'
import { GALLERY } from '../data/gallery'

export default function AboutVillage() {
  const { t } = useTranslation()
  const { village, municipality, province } = useVillageInfo()
  const sections = t('about.sections', {
    returnObjects: true,
    village,
    municipality,
    province,
    distanceBerkovitsa: VILLAGE.distanceToBerkovitsa,
    distanceMontana: VILLAGE.distanceToMontana,
    distanceSofia: VILLAGE.distanceToSofia,
    elevation: VILLAGE.elevation,
  })
  const timeline = t('about.timeline', { returnObjects: true })
  const toponyms = t('about.toponyms', { returnObjects: true })

  const [activeEraId, setActiveEraId] = useState(timeline[0]?.id || 'thracian')
  const [activeToponymIndex, setActiveToponymIndex] = useState(0)

  const activeEra = timeline.find((item) => item.id === activeEraId) || timeline[0]
  const activeToponym = toponyms[activeToponymIndex] || toponyms[0]

  function scrollToChapter(index) {
    document
      .getElementById(`chapter-${index}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="section page-section">
      <div className="container">
        <Reveal>
          <div className="page-hero-banner">
            <img
              src={GALLERY[5].src}
              alt={t('about.title')}
              referrerPolicy="no-referrer"
              decoding="async"
            />
            <div className="page-hero-banner__scrim" aria-hidden="true" />
            <div className="page-hero-banner__content">
              <h1 className="page-title">{t('about.title')}</h1>
              <p className="section__lead">{t('about.lead', { village })}</p>
              <p className="page-hero-banner__caption">{t('gallery.illustrationDetail')}</p>
            </div>
          </div>
        </Reveal>

        <div className="about-layout">
          <aside className="about-toc" aria-label={t('about.tocLabel')}>
            <p className="about-toc__label">{t('about.tocLabel')}</p>
            <nav className="about-toc__list">
              {sections.map((section, index) => (
                <button
                  key={section.heading}
                  type="button"
                  className="about-toc__btn"
                  onClick={() => scrollToChapter(index)}
                >
                  <span className="about-toc__num">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{section.heading}</span>
                </button>
              ))}
            </nav>
          </aside>

          <div className="about-content">
            <div className="editorial-sheet">
              {sections.map((section, index) => (
                <Reveal
                  key={section.heading}
                  delay={index * 0.04}
                  as="article"
                  className="editorial-chapter"
                >
                  <span
                    id={`chapter-${index}`}
                    className="editorial-chapter__num"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="editorial-chapter__body">
                    <h2>{section.heading}</h2>
                    <p>{section.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.08} className="interactive-widget">
              <div className="interactive-widget__head">
                <Clock size={20} aria-hidden="true" />
                <h2>{t('about.timelineTitle')}</h2>
              </div>

              <div className="timeline-tabs" role="tablist" aria-label={t('about.timelineTitle')}>
                {timeline.map((item) => {
                  const selected = item.id === activeEra?.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`timeline-tab ${selected ? 'is-active' : ''}`}
                      onClick={() => setActiveEraId(item.id)}
                    >
                      <span className="timeline-tab__period">{item.period}</span>
                      <span className="timeline-tab__title">{item.title}</span>
                    </button>
                  )
                })}
              </div>

              {activeEra && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeEra.id}
                    role="tabpanel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="timeline-detail"
                  >
                    <p className="timeline-detail__period">{activeEra.period}</p>
                    <h3>{activeEra.title}</h3>
                    <p>{activeEra.detail}</p>
                  </motion.div>
                </AnimatePresence>
              )}
            </Reveal>

            <Reveal delay={0.12} className="interactive-widget">
              <div className="interactive-widget__head">
                <BookOpen size={20} aria-hidden="true" />
                <h2>{t('about.toponymsTitle')}</h2>
              </div>
              <p className="interactive-widget__lead">{t('about.toponymsLead')}</p>

              <div className="seg-tabs seg-tabs--wrap" role="tablist" aria-label={t('about.toponymsTitle')}>
                {toponyms.map((item, idx) => {
                  const selected = idx === activeToponymIndex
                  return (
                    <button
                      key={item.name}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`seg-tab ${selected ? 'is-active' : ''}`}
                      onClick={() => setActiveToponymIndex(idx)}
                    >
                      {item.name}
                    </button>
                  )
                })}
              </div>

              {activeToponym && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeToponym.name}
                    role="tabpanel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="toponym-detail"
                  >
                    <h3>{activeToponym.name}</h3>
                    <p className="toponym-detail__meaning">{activeToponym.meaning}</p>
                    <p>{activeToponym.note}</p>
                  </motion.div>
                </AnimatePresence>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
