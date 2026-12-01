import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowDown } from 'lucide-react'
import { motion, useMotionValue, useReducedMotion } from 'framer-motion'
import { useVillageInfo } from '../hooks/useVillageInfo'
import { BULGARIA_CENTER, BULGARIA_ZOOM, VILLAGE } from '../data/village'

const START = { lat: BULGARIA_CENTER[0], lng: BULGARIA_CENTER[1], zoom: BULGARIA_ZOOM - 0.3 }
const END = { lat: VILLAGE.lat, lng: VILLAGE.lng, zoom: 15.2 }
const END_THRESHOLD = 0.985

const SAT_URL = (z, x, y) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`

const REF_URL = (z, x, y) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function lngToWorldX(lng) {
  return (lng + 180) / 360
}

function latToWorldY(lat) {
  const rad = (lat * Math.PI) / 180
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2
}

// Cache loaded tiles across re-renders so scrolling up/down is instantaneous.
const tileCache = new Map()

function requestTile(key, url, onLoad) {
  const existing = tileCache.get(key)
  if (existing) return existing

  const entry = { img: null, status: 'loading' }
  tileCache.set(key, entry)

  if (typeof Image === 'undefined') return entry

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.decoding = 'async'
  img.onload = () => {
    entry.img = img
    entry.status = 'ready'
    onLoad?.()
  }
  img.onerror = () => {
    entry.status = 'error'
  }
  img.src = url
  return entry
}

// Preload a compact pyramid of satellite tiles along the Bulgaria -> Kotenovtsi trajectory.
function preloadFlightPyramid(onLoad) {
  const stops = [
    { lat: START.lat, lng: START.lng, z: 7 },
    { lat: lerp(START.lat, END.lat, 0.45), lng: lerp(START.lng, END.lng, 0.45), z: 9 },
    { lat: END.lat, lng: END.lng, z: 11 },
    { lat: END.lat, lng: END.lng, z: 13 },
    { lat: END.lat, lng: END.lng, z: 15 },
  ]
  for (const stop of stops) {
    const n = 2 ** stop.z
    const cx = Math.floor(lngToWorldX(stop.lng) * n)
    const cy = Math.floor(latToWorldY(stop.lat) * n)
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const tx = ((cx + dx) % n + n) % n
        const ty = Math.max(0, Math.min(n - 1, cy + dy))
        requestTile(`sat:${stop.z}:${tx}:${ty}`, SAT_URL(stop.z, tx, ty), onLoad)
      }
    }
  }
}

export default function ScrollZoomVideo() {
  const { t } = useTranslation()
  const { village, municipality, province } = useVillageInfo()
  const reduceMotion = useReducedMotion()

  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const telemetryRef = useRef(null)
  const [tilesReady, setTilesReady] = useState(false)
  const [atEnd, setAtEnd] = useState(false)
  const overlayOpacity = useMotionValue(1)
  const scrollProgress = useMotionValue(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    let resizeRaf = 0
    let currentT = reduceMotion ? 1 : 0
    let hasNotifiedReady = false

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth || window.innerWidth
      const height = canvas.clientHeight || window.innerHeight
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
    }

    function updateTelemetryReadout(eased) {
      const el = telemetryRef.current
      if (!el) return
      const lat = lerp(START.lat, END.lat, eased)
      const lng = lerp(START.lng, END.lng, eased)
      const zoom = lerp(START.zoom, END.zoom, eased)
      el.textContent = `${lat.toFixed(4)}° N · ${lng.toFixed(4)}° E · z${zoom.toFixed(1)} · ${VILLAGE.elevation} m`
    }

    function drawMap(linear) {
      resizeCanvas()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.width / dpr
      const height = canvas.height / dpr
      if (width === 0 || height === 0) return

      ctx.save()
      ctx.scale(dpr, dpr)

      const eased = easeInOutCubic(linear)
      updateTelemetryReadout(eased)

      // Interpolate in Mercator world space so flight feels smooth and centered.
      const startX = lngToWorldX(START.lng)
      const startY = latToWorldY(START.lat)
      const endX = lngToWorldX(END.lng)
      const endY = latToWorldY(END.lat)

      const centerWorldX = lerp(startX, endX, eased)
      const centerWorldY = lerp(startY, endY, eased)
      const zoom = lerp(START.zoom, END.zoom, eased)
      const worldScale = 256 * 2 ** zoom

      ctx.fillStyle = '#18281d'
      ctx.fillRect(0, 0, width, height)

      const targetZ = Math.min(16, Math.max(6, Math.round(zoom)))
      const pyramidLevels = [7, 9, 11, 13, 15, targetZ]
        .filter((z, idx, arr) => z <= targetZ + 1 && arr.indexOf(z) === idx)
        .sort((a, b) => a - b)

      let drewAnyTile = false

      for (const z of pyramidLevels) {
        const n = 2 ** z
        const tilePx = worldScale / n

        const leftWorld = centerWorldX - width / 2 / worldScale
        const rightWorld = centerWorldX + width / 2 / worldScale
        const topWorld = centerWorldY - height / 2 / worldScale
        const bottomWorld = centerWorldY + height / 2 / worldScale

        const minTx = Math.floor(leftWorld * n) - 1
        const maxTx = Math.floor(rightWorld * n) + 1
        const minTy = Math.max(0, Math.floor(topWorld * n) - 1)
        const maxTy = Math.min(n - 1, Math.floor(bottomWorld * n) + 1)
        const isCurrentLayer = z === targetZ

        for (let txRaw = minTx; txRaw <= maxTx; txRaw++) {
          const tx = ((txRaw % n) + n) % n
          for (let ty = minTy; ty <= maxTy; ty++) {
            const key = `sat:${z}:${tx}:${ty}`
            const entry = isCurrentLayer
              ? requestTile(key, SAT_URL(z, tx, ty), scheduleRedraw)
              : tileCache.get(key)

            if (entry?.status === 'ready' && entry.img) {
              const sx = width / 2 + (txRaw / n - centerWorldX) * worldScale
              const sy = height / 2 + (ty / n - centerWorldY) * worldScale
              ctx.drawImage(entry.img, sx, sy, tilePx + 0.6, tilePx + 0.6)
              drewAnyTile = true
            }
          }
        }
      }

      // Overlay Esri regional labels smoothly fading out as village detail appears
      if (zoom < 12.2) {
        const refZ = Math.min(11, Math.max(6, Math.round(zoom)))
        const n = 2 ** refZ
        const tilePx = worldScale / n
        const minTx = Math.floor((centerWorldX - width / 2 / worldScale) * n)
        const maxTx = Math.floor((centerWorldX + width / 2 / worldScale) * n)
        const minTy = Math.max(0, Math.floor((centerWorldY - height / 2 / worldScale) * n))
        const maxTy = Math.min(n - 1, Math.floor((centerWorldY + height / 2 / worldScale) * n))

        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(0.75, 1 - (zoom - 9.5) / 2.7))
        for (let txRaw = minTx; txRaw <= maxTx; txRaw++) {
          const tx = ((txRaw % n) + n) % n
          for (let ty = minTy; ty <= maxTy; ty++) {
            const entry = requestTile(`ref:${refZ}:${tx}:${ty}`, REF_URL(refZ, tx, ty), scheduleRedraw)
            if (entry?.status === 'ready' && entry.img) {
              const sx = width / 2 + (txRaw / n - centerWorldX) * worldScale
              const sy = height / 2 + (ty / n - centerWorldY) * worldScale
              ctx.drawImage(entry.img, sx, sy, tilePx + 0.5, tilePx + 0.5)
            }
          }
        }
        ctx.restore()
      }

      // Faint centre hairlines
      ctx.save()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(width / 2, 0)
      ctx.lineTo(width / 2, height)
      ctx.moveTo(0, height / 2)
      ctx.lineTo(width, height / 2)
      ctx.stroke()
      ctx.restore()

      // Village pin with its two rings
      const pinX = width / 2 + (endX - centerWorldX) * worldScale
      const pinY = height / 2 + (endY - centerWorldY) * worldScale
      if (pinX >= -80 && pinX <= width + 80 && pinY >= -80 && pinY <= height + 80) {
        const pinOpacity = Math.min(1, Math.max(0.55, eased * 1.25))
        ctx.save()
        ctx.globalAlpha = pinOpacity

        const innerRadius = lerp(11, 22, Math.max(0, (eased - 0.35) * 1.54))
        const outerRadius = innerRadius + 14

        // Outer arc
        ctx.beginPath()
        ctx.arc(pinX, pinY, outerRadius, -Math.PI * 0.85, Math.PI * 0.85)
        ctx.strokeStyle = 'rgba(244, 198, 104, 0.65)'
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Inner dashed ring
        ctx.beginPath()
        ctx.arc(pinX, pinY, innerRadius, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(250, 247, 240, 0.9)'
        ctx.lineWidth = 1.4
        ctx.setLineDash([4, 4])
        ctx.stroke()
        ctx.setLineDash([])

        // Short ticks around the pin
        const tick = 6
        ctx.strokeStyle = 'rgba(244, 198, 104, 0.9)'
        ctx.lineWidth = 1.3
        ctx.beginPath()
        ctx.moveTo(pinX - outerRadius - tick, pinY)
        ctx.lineTo(pinX - outerRadius + 2, pinY)
        ctx.moveTo(pinX + outerRadius - 2, pinY)
        ctx.lineTo(pinX + outerRadius + tick, pinY)
        ctx.moveTo(pinX, pinY - outerRadius - tick)
        ctx.lineTo(pinX, pinY - outerRadius + 2)
        ctx.moveTo(pinX, pinY + outerRadius - 2)
        ctx.lineTo(pinX, pinY + outerRadius + tick)
        ctx.stroke()

        // Core marker
        ctx.beginPath()
        ctx.arc(pinX, pinY, 5.5, 0, Math.PI * 2)
        ctx.fillStyle = '#d9483b'
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = '#faf7f0'
        ctx.stroke()

        // Village label, shown as the view closes in
        if (eased > 0.56) {
          const labelAlpha = Math.min(1, (eased - 0.56) / 0.25)
          ctx.globalAlpha = labelAlpha
          const label = `${village} · ${VILLAGE.elevation} m`
          ctx.font = '600 13px Manrope, system-ui, sans-serif'
          const textW = ctx.measureText(label).width
          const boxW = textW + 22
          const boxH = 30
          const boxX = pinX - boxW / 2
          const boxY = pinY - outerRadius - boxH - 12

          ctx.fillStyle = 'rgba(14, 24, 18, 0.86)'
          ctx.beginPath()
          ctx.roundRect(boxX, boxY, boxW, boxH, 8)
          ctx.fill()
          ctx.strokeStyle = 'rgba(244, 198, 104, 0.55)'
          ctx.lineWidth = 1
          ctx.stroke()

          ctx.fillStyle = '#faf7f0'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(label, pinX, boxY + boxH / 2 + 0.5)
        }

        ctx.restore()
      }

      if (drewAnyTile && !hasNotifiedReady) {
        hasNotifiedReady = true
        setTilesReady(true)
      }

      ctx.restore()
    }

    function scheduleRedraw() {
      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          frame = 0
          drawMap(currentT)
        })
      }
    }

    function updateFromScroll() {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = el.offsetHeight - window.innerHeight
      const scrolled = -rect.top
      const linear = total > 0 ? Math.min(1, Math.max(0, scrolled / total)) : 0
      currentT = reduceMotion ? 1 : linear

      scrollProgress.set(linear)
      overlayOpacity.set(Math.max(0, 1 - linear * 1.45))

      const ended = linear >= END_THRESHOLD
      setAtEnd((prev) => (prev === ended ? prev : ended))
      scheduleRedraw()
    }

    function onResize() {
      if (!resizeRaf) {
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0
          drawMap(currentT)
        })
      }
    }

    preloadFlightPyramid(scheduleRedraw)
    updateFromScroll()
    window.addEventListener('scroll', updateFromScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(resizeRaf)
      window.removeEventListener('scroll', updateFromScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [reduceMotion, overlayOpacity, scrollProgress, village])

  function handleExploreClick() {
    document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div
      ref={containerRef}
      className={`scroll-map ${atEnd ? 'scroll-map--ended' : ''}`}
    >
      <div className="scroll-map__sticky">
        <img
          src={`${import.meta.env.BASE_URL}video/kotenovci-zoom-poster.jpg`}
          alt=""
          aria-hidden="true"
          className="scroll-map__fallback"
        />
        <canvas
          ref={canvasRef}
          className={`scroll-map__canvas ${tilesReady ? 'is-ready' : ''}`}
          aria-hidden="true"
        />
        {!tilesReady && !reduceMotion && (
          <span className="scroll-map__loading" aria-hidden="true" />
        )}

        <div className="hud-brackets" style={{ opacity: atEnd ? 0 : 1 }} aria-hidden="true" />

        <div
          className="scroll-map__telemetry tabular-nums"
          style={{ opacity: atEnd ? 0 : 1 }}
          aria-hidden="true"
        >
          <span ref={telemetryRef}>
            {START.lat.toFixed(4)}° N · {START.lng.toFixed(4)}° E · z{START.zoom.toFixed(1)} · {VILLAGE.elevation} m
          </span>
        </div>

        <div
          className="scroll-map__overlay"
          style={{ opacity: atEnd ? 0 : 1, transition: 'opacity 0.3s ease' }}
        >
          <motion.div
            className="scroll-map__text"
            style={{ opacity: overlayOpacity }}
          >
            <h1>{t('home.hero.welcome', { village })}</h1>
            <span className="scroll-map__divider" aria-hidden="true" />
            <p>{t('home.hero.subtitle', { municipality, province })}</p>
            <div className="scroll-map__actions">
              <button
                type="button"
                className="hero-cta"
                onClick={handleExploreClick}
                disabled={atEnd}
              >
                <span>{t('home.hero.exploreCta')}</span>
                <ArrowDown size={16} aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          <motion.div
            className="scroll-map__scroll"
            style={{ opacity: atEnd ? 0 : overlayOpacity }}
          >
            <span>{t('home.hero.hint')}</span>
            <span className="scroll-map__scroll-line" aria-hidden="true" />
          </motion.div>
        </div>

        <span className="map-credit" dir="ltr">Imagery © Esri, Maxar, Earthstar Geographics</span>

        <motion.div
          className="scroll-map__progress"
          style={{ scaleX: scrollProgress }}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
