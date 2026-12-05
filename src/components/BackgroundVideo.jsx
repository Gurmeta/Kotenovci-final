import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { usePortraitFraming } from '../hooks/usePortraitFraming'

const PLAYBACK_RATE = 0.6

export default function BackgroundVideo() {
  const videoRef = useRef(null)
  const reduceMotion = useReducedMotion()

  usePortraitFraming(videoRef, !reduceMotion)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const applyRate = () => {
      video.playbackRate = PLAYBACK_RATE
    }

    // Pause and freeze on the poster when motion is reduced; we don't
    // need to drop the element entirely because the gradient and sun
    // glow still provide depth.
    if (reduceMotion) {
      video.pause()
      video.preload = 'none'
      return
    }

    // Some browsers (Safari iOS) reset playbackRate after a stall, after
    // loading metadata or when the tab returns to the foreground.
    const events = ['play', 'playing', 'loadedmetadata', 'seeked', 'ratechange']
    const onVisibility = () => {
      if (!document.hidden) applyRate()
    }

    applyRate()
    events.forEach((name) => video.addEventListener(name, applyRate))
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      events.forEach((name) => video.removeEventListener(name, applyRate))
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduceMotion])

  return (
    <div className="bg-video" aria-hidden="true">
      <video
        ref={videoRef}
        className="bg-video__el"
        src={`${import.meta.env.BASE_URL}video/kotenovci.mp4`}
        autoPlay={!reduceMotion}
        muted
        loop
        playsInline
        preload="metadata"
        poster={`${import.meta.env.BASE_URL}video/kotenovci-poster.jpg`}
      />
      <div className="bg-video__sun" />
      <div className="bg-video__scrim" />
    </div>
  )
}
