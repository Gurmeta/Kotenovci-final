import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ExternalLink, MousePointerClick } from 'lucide-react'
import { VILLAGE } from '../data/village'

const PREVIEW_ZOOM = 13.4
const PREVIEW_CENTER = { lat: 43.2935, lng: 23.0718 }

const SAT_URL = (z, x, y) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`

const RIVER_COORDS = [
  [23.0490, 43.3190], [23.0550, 43.3095], [23.0610, 43.3010],
  [23.0665, 43.2935], [23.0702, 43.2882], [23.0736, 43.2825],
  [23.0805, 43.2760], [23.0885, 43.2700], [23.0990, 43.2625],
]

const TRAILS = [
  // Trail to Tserovski Peak (425 m)
  [[23.0718, 43.2872], [23.0692, 43.2912], [23.0674, 43.2955], [23.0650, 43.3005], [23.0615, 43.3055], [23.0585, 43.3102], [23.0560, 43.3140]],
  // Forest track to Thracian Sanctuary
  [[23.0718, 43.2872], [23.0706, 43.2905], [23.0696, 43.2938], [23.0702, 43.2968], [23.0710, 43.2995]],
  // Ridge trail to Todorika Peak (340 m)
  [[23.0718, 43.2872], [23.0748, 43.2914], [23.0778, 43.2962], [23.0802, 43.3008], [23.0820, 43.3050]],
  // Trail to Zdravitsa
  [[23.0718, 43.2872], [23.0682, 43.2896], [23.0646, 43.2915], [23.0610, 43.2920]],
]

function lngToWorldX(lng) {
  return (lng + 180) / 360
}

function latToWorldY(lat) {
  const rad = (lat * Math.PI) / 180
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2
}

// Static satellite preview with trails and landmarks, shown until the map is activated.
export default function InteractiveMap() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const focusId = searchParams.get('focus')

  const [manualActive, setManualActive] = useState(false)
  const active = manualActive || Boolean(focusId)
  const frameRef = useRef(null)
  const canvasRef = useRef(null)

  const base = import.meta.env.BASE_URL
  const mapUrl = focusId
    ? `${base}map/index.html?focus=${encodeURIComponent(focusId)}`
    : `${base}map/index.html`

  useEffect(() => {
    if (active) frameRef.current?.focus()
  }, [active])

  useEffect(() => {
    if (active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let disposed = false
    const tiles = new Map()

    function project(lng, lat, width, height) {
      const worldScale = 256 * 2 ** PREVIEW_ZOOM
      const cx = lngToWorldX(PREVIEW_CENTER.lng)
      const cy = latToWorldY(PREVIEW_CENTER.lat)
      return {
        x: width / 2 + (lngToWorldX(lng) - cx) * worldScale,
        y: height / 2 + (latToWorldY(lat) - cy) * worldScale,
      }
    }

    function drawPreview() {
      if (disposed) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth || 960
      const height = canvas.clientHeight || 520
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }

      ctx.save()
      ctx.scale(dpr, dpr)

      // Plain backdrop while tiles load
      const grad = ctx.createLinearGradient(0, 0, width, height)
      grad.addColorStop(0, '#18281d')
      grad.addColorStop(0.55, '#203528')
      grad.addColorStop(1, '#121e16')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)

      // Draw real Esri World_Imagery satellite tiles centered on Kotenovtsi
      const z = 13
      const n = 2 ** z
      const worldScale = 256 * 2 ** PREVIEW_ZOOM
      const tilePx = worldScale / n
      const cxWorld = lngToWorldX(PREVIEW_CENTER.lng)
      const cyWorld = latToWorldY(PREVIEW_CENTER.lat)

      const minTx = Math.floor((cxWorld - width / 2 / worldScale) * n) - 1
      const maxTx = Math.floor((cxWorld + width / 2 / worldScale) * n) + 1
      const minTy = Math.max(0, Math.floor((cyWorld - height / 2 / worldScale) * n) - 1)
      const maxTy = Math.min(n - 1, Math.floor((cyWorld + height / 2 / worldScale) * n) + 1)

      for (let txRaw = minTx; txRaw <= maxTx; txRaw++) {
        const tx = ((txRaw % n) + n) % n
        for (let ty = minTy; ty <= maxTy; ty++) {
          const key = `${z}:${tx}:${ty}`
          let entry = tiles.get(key)
          if (!entry && typeof Image !== 'undefined') {
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.decoding = 'async'
            entry = { img, loaded: false }
            tiles.set(key, entry)
            img.onload = () => {
              entry.loaded = true
              drawPreview()
            }
            img.src = SAT_URL(z, tx, ty)
          }
          if (entry?.loaded) {
            const sx = width / 2 + (txRaw / n - cxWorld) * worldScale
            const sy = height / 2 + (ty / n - cyWorld) * worldScale
            ctx.drawImage(entry.img, sx, sy, tilePx + 0.6, tilePx + 0.6)
          }
        }
      }

      // Shade and faint grid lines
      ctx.fillStyle = 'rgba(12, 22, 16, 0.28)'
      ctx.fillRect(0, 0, width, height)

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.lineWidth = 1
      const step = 96
      for (let gx = (width / 2) % step; gx < width; gx += step) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, height)
        ctx.stroke()
      }
      for (let gy = (height / 2) % step; gy < height; gy += step) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(width, gy)
        ctx.stroke()
      }

      // Draw Zlatitsa River with casing
      const riverPts = RIVER_COORDS.map(([lng, lat]) => project(lng, lat, width, height))
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      riverPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      ctx.strokeStyle = 'rgba(10, 20, 30, 0.68)'
      ctx.lineWidth = 5
      ctx.stroke()
      ctx.strokeStyle = '#54a8ff'
      ctx.lineWidth = 2.4
      ctx.stroke()

      // Mountain trails with a dark casing
      TRAILS.forEach((coords) => {
        const pts = coords.map(([lng, lat]) => project(lng, lat, width, height))
        ctx.beginPath()
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
        ctx.setLineDash([7, 5])
        ctx.strokeStyle = 'rgba(10, 18, 13, 0.72)'
        ctx.lineWidth = 4.6
        ctx.stroke()
        ctx.strokeStyle = '#f4c668'
        ctx.lineWidth = 2.2
        ctx.stroke()
        ctx.setLineDash([])
      })

      // Draw key markers (Sanctuary & Village)
      const landmarks = [
        { lng: 23.07098, lat: 43.29946, color: '#d9483b', ring: true },
        { lng: VILLAGE.lng, lat: VILLAGE.lat, color: '#4ade80', ring: true },
        { lng: 23.0560, lat: 43.3140, color: '#f4c668', ring: false },
        { lng: 23.0820, lat: 43.3050, color: '#f4c668', ring: false },
      ]

      landmarks.forEach((lm) => {
        const pt = project(lm.lng, lm.lat, width, height)
        if (lm.ring) {
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 16, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(244, 198, 104, 0.78)'
          ctx.lineWidth = 1.4
          ctx.setLineDash([4, 3])
          ctx.stroke()
          ctx.setLineDash([])
        }
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2)
        ctx.fillStyle = lm.color
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = '#ffffff'
        ctx.stroke()
      })

      ctx.restore()
    }

    drawPreview()
    window.addEventListener('resize', drawPreview)
    return () => {
      disposed = true
      window.removeEventListener('resize', drawPreview)
    }
  }, [active])

  return (
    <div className="interactive-map">
      <div className="interactive-map__header">
        <div>
          <h2 className="interactive-map__title">{t('contacts.mapTitle')}</h2>
          <p className="interactive-map__desc">{t('contacts.mapDesc')}</p>
        </div>
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener"
          className="interactive-map__open"
        >
          {t('contacts.mapOpen')}
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      </div>

      <div className="interactive-map__frame">
        {active ? (
          <iframe
            ref={frameRef}
            src={mapUrl}
            title={t('contacts.mapTitle')}
            className="interactive-map__iframe"
            allow="fullscreen"
          />
        ) : (
          <button
            type="button"
            onClick={() => setManualActive(true)}
            aria-label={t('contacts.mapActivate')}
            className="interactive-map__activate"
          >
            <canvas
              ref={canvasRef}
              className="interactive-map__canvas"
              aria-hidden="true"
            />
            <span className="hud-brackets" aria-hidden="true" />
            <span className="interactive-map__hud-coords tabular-nums" aria-hidden="true">
              {VILLAGE.lat.toFixed(4)}° N · {VILLAGE.lng.toFixed(4)}° E · {VILLAGE.elevation} m
            </span>
            <span className="map-credit" dir="ltr">Imagery © Esri, Maxar, Earthstar Geographics</span>
            <span className="interactive-map__cta">
              <MousePointerClick size={18} aria-hidden="true" />
              <span>{t('contacts.mapActivate')}</span>
            </span>
          </button>
        )}
      </div>
    </div>
  )
}
