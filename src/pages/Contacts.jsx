import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { Car, Check, Copy, ExternalLink, Mail, MapPin, Send } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import InteractiveMap from '../components/InteractiveMap'
import { useVillageInfo } from '../hooks/useVillageInfo'
import { MUNICIPALITY_EMAIL, ROUTE_ORIGINS, VILLAGE } from '../data/village'
import { copyText } from '../utils'

export default function Contacts() {
  const { t } = useTranslation()
  const { village, municipality, province } = useVillageInfo()
  const location = useLocation()

  const origins = t('contacts.directions.origins', { returnObjects: true })
  const topics = t('contacts.inquiry.topics', { returnObjects: true })

  const [selectedOriginId, setSelectedOriginId] = useState(origins[0]?.id || 'sofia')
  const [coordsCopied, setCoordsCopied] = useState(false)
  const [name, setName] = useState('')
  const [topicIndex, setTopicIndex] = useState(0)
  const [message, setMessage] = useState('')
  const activeTopic = topics[topicIndex] || topics[0] || ''
  const [inquiryCopied, setInquiryCopied] = useState(false)
  const [inquiryFailed, setInquiryFailed] = useState(false)
  const coordsTimerRef = useRef(null)
  const inquiryTimerRef = useRef(null)

  const coordsString = `${VILLAGE.lat}, ${VILLAGE.lng}`
  const activeOrigin = origins.find((o) => o.id === selectedOriginId) || origins[0]
  const activeRouteMeta =
    ROUTE_ORIGINS.find((r) => r.id === activeOrigin?.id) || ROUTE_ORIGINS[0]

  useEffect(() => {
    return () => {
      if (coordsTimerRef.current) clearTimeout(coordsTimerRef.current)
      if (inquiryTimerRef.current) clearTimeout(inquiryTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (location.hash === '#map') {
      document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.hash, location.search])

  async function handleCopyCoords() {
    if (!(await copyText(coordsString))) return
    if (coordsTimerRef.current) clearTimeout(coordsTimerRef.current)
    setCoordsCopied(true)
    coordsTimerRef.current = setTimeout(() => setCoordsCopied(false), 2000)
  }

  async function handleInquirySubmit(e) {
    e.preventDefault()
    const trimmedMessage = message.trim()
    if (!trimmedMessage) return

    const formatted = [
      `${t('contacts.inquiry.topicLabel')}: ${activeTopic}`,
      `${t('contacts.inquiry.nameLabel')}: ${name.trim() || '—'}`,
      '',
      trimmedMessage,
    ].join('\n')

    // The email button opens the visitor's mail app with the message filled in.
    if (e.nativeEvent.submitter?.value === 'email') {
      const subject = encodeURIComponent(`${village}: ${activeTopic}`)
      const body = encodeURIComponent(formatted)
      window.location.href = `mailto:${MUNICIPALITY_EMAIL}?subject=${subject}&body=${body}`
      return
    }

    const copied = await copyText(formatted)
    setInquiryFailed(!copied)
    if (!copied) return
    if (inquiryTimerRef.current) clearTimeout(inquiryTimerRef.current)
    setInquiryCopied(true)
    inquiryTimerRef.current = setTimeout(() => setInquiryCopied(false), 4000)
  }

  return (
    <section className="section page-section">
      <div className="container">
        <Reveal>
          <h1 className="page-title">{t('contacts.title')}</h1>
          <p className="section__lead">{t('contacts.lead', { village })}</p>
        </Reveal>

        <div className="grid grid--2 contacts-cards">
          <Reveal className="card contacts-card">
            <h2 className="contacts-card__title">
              <MapPin size={20} aria-hidden="true" />
              <span>{t('contacts.infoTitle')}</span>
            </h2>
            <address className="contacts-address">
              {t('contacts.addressVillage', { village })}
              <br />
              {t('contacts.addressMunicipality', { municipality })}
              <br />
              {t('contacts.addressProvince', { province })}
              <br />
              {t('contacts.addressPostal', { postalCode: VILLAGE.postalCode })}
            </address>

            <div className="coords-row">
              <div>
                <span className="coords-row__label">{t('contacts.coordsLabel')}</span>
                <span className="coords-row__value tabular-nums">{coordsString}</span>
              </div>
              <button
                type="button"
                className="attraction-action"
                onClick={handleCopyCoords}
              >
                {coordsCopied ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
                <span>
                  {coordsCopied ? t('contacts.copied') : t('contacts.copyCoords')}
                </span>
              </button>
            </div>

            <p className="contacts-card__note">
              {t('contacts.note', { municipality })}
            </p>
          </Reveal>

          <Reveal delay={0.06} className="card useful-links">
            <h2 className="contacts-card__title">{t('contacts.linksTitle')}</h2>
            <ul>
              <li>
                <a
                  href="https://www.berkovitsa.bg/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{t('contacts.linkMunicipality')}</span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={t('contacts.linkWikipediaUrl')}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{t('contacts.linkWikipedia')}</span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${VILLAGE.lat},${VILLAGE.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{t('contacts.directions.openGoogleMaps')}</span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${VILLAGE.lat}&mlon=${VILLAGE.lng}#map=14/${VILLAGE.lat}/${VILLAGE.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{t('contacts.directions.openOsm')}</span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.08} className="interactive-widget contacts-directions">
          <div className="interactive-widget__head">
            <Car size={20} aria-hidden="true" />
            <h2>{t('contacts.directions.title')}</h2>
          </div>
          <p className="interactive-widget__lead">{t('contacts.directions.lead')}</p>

          <div
            className="seg-tabs seg-tabs--wrap"
            role="tablist"
            aria-label={t('contacts.directions.title')}
          >
            {origins.map((origin) => {
              const selected = origin.id === activeOrigin?.id
              return (
                <button
                  key={origin.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`seg-tab ${selected ? 'is-active' : ''}`}
                  onClick={() => setSelectedOriginId(origin.id)}
                >
                  {origin.city}
                </button>
              )
            })}
          </div>

          {activeOrigin && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeOrigin.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="route-summary"
              >
                <div className="route-summary__metrics">
                  <span className="tabular-nums">
                    {t('contacts.directions.kmValue', {
                      km: activeRouteMeta.distanceKm,
                    })}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {t('contacts.directions.durationValue', {
                      minutes: activeRouteMeta.durationMin,
                    })}
                  </span>
                </div>
                <p className="route-summary__path">{activeOrigin.route}</p>
                <p className="route-summary__note">{activeOrigin.note}</p>
              </motion.div>
            </AnimatePresence>
          )}
        </Reveal>

        <Reveal delay={0.12} className="contacts-map-wrap">
          <div id="map">
            <InteractiveMap />
          </div>
        </Reveal>

        <Reveal delay={0.14} className="interactive-widget inquiry-card">
          <div className="interactive-widget__head">
            <Send size={19} aria-hidden="true" />
            <h2>{t('contacts.inquiry.title')}</h2>
          </div>
          <p className="interactive-widget__lead">{t('contacts.inquiry.lead')}</p>

          <form className="inquiry-form" onSubmit={handleInquirySubmit}>
            <div className="grid grid--2">
              <label className="form-field">
                <span>{t('contacts.inquiry.nameLabel')}</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('contacts.inquiry.namePlaceholder')}
                />
              </label>

              <label className="form-field">
                <span>{t('contacts.inquiry.topicLabel')}</span>
                <select
                  value={topicIndex}
                  onChange={(e) => setTopicIndex(Number(e.target.value))}
                >
                  {topics.map((item, idx) => (
                    <option key={item} value={idx}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="form-field">
              <span>{t('contacts.inquiry.messageLabel')}</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('contacts.inquiry.messagePlaceholder')}
              />
            </label>

            <div className="inquiry-form__footer">
              <button type="submit" className="button">
                {inquiryCopied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )}
                <span>
                  {inquiryCopied
                    ? t('contacts.inquiry.copied')
                    : t('contacts.inquiry.submitLabel')}
                </span>
              </button>

              <button type="submit" value="email" className="button button--ghost">
                <Mail size={16} aria-hidden="true" />
                <span>{t('contacts.inquiry.emailLabel')}</span>
              </button>
              <a className="inquiry-form__email" href={`mailto:${MUNICIPALITY_EMAIL}`}>
                {MUNICIPALITY_EMAIL}
              </a>

              {inquiryFailed && (
                <p className="inquiry-form__status" role="alert">
                  {t('contacts.inquiry.failedText')}
                </p>
              )}

              {inquiryCopied && (
                <p className="inquiry-form__status" role="status">
                  {t('contacts.inquiry.successText')}
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
