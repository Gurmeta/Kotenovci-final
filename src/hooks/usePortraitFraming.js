import { useEffect } from 'react'
import { framingAt } from '../videoFraming'

const PORTRAIT = '(orientation: portrait)'

/**
 * Pans the cropped video on portrait screens so that both flags come into
 * view. Landscape screens keep the position set in the stylesheet.
 */
export function usePortraitFraming(videoRef, enabled) {
  useEffect(() => {
    const video = videoRef.current
    if (!video || !enabled) return

    const portrait = window.matchMedia(PORTRAIT)
    let frame = 0
    let applied = ''

    const apply = () => {
      const next = portrait.matches
        ? `${framingAt(video.currentTime).toFixed(1)}% 50%`
        : ''
      // Most of the loop holds still, so the style is rarely written.
      if (next !== applied) {
        video.style.objectPosition = next
        applied = next
      }
    }

    const tick = () => {
      apply()
      frame = requestAnimationFrame(tick)
    }

    const sync = () => {
      cancelAnimationFrame(frame)
      apply()
      if (portrait.matches && !video.paused) frame = requestAnimationFrame(tick)
    }

    const events = ['playing', 'pause', 'seeked']
    events.forEach((name) => video.addEventListener(name, sync))
    portrait.addEventListener('change', sync)
    sync()

    return () => {
      cancelAnimationFrame(frame)
      events.forEach((name) => video.removeEventListener(name, sync))
      portrait.removeEventListener('change', sync)
      video.style.objectPosition = ''
    }
  }, [videoRef, enabled])
}
