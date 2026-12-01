import { useEffect, useRef, useState } from 'react'

/**
 * Show-on-scroll-up header behaviour.
 *
 * The header stays visible:
 *   - at the top of the page,
 *   - while the user scrolls up,
 *   - while the mouse is near the top edge,
 *   - while a control inside it has keyboard focus,
 *   - while the mobile menu is open.
 *
 * Otherwise it auto-hides after HIDE_DELAY ms of idle scrolling down.
 */
export function useSmartHeader({ isOpen = false } = {}) {
  const [scrolled, setScrolled] = useState(false)
  const [visible, setVisible] = useState(true)
  const headerRef = useRef(null)
  const hideTimer = useRef(null)

  const HIDE_DELAY = 2200
  const REVEAL_ZONE = 90
  const SCROLLED_THRESHOLD = 40

  useEffect(() => {
    function scheduleHide() {
      clearTimeout(hideTimer.current)
      const active = document.activeElement
      const hasFocus =
        headerRef.current?.contains(active) && active?.matches?.(':focus-visible')
      if (window.scrollY > SCROLLED_THRESHOLD && !isOpen && !hasFocus) {
        hideTimer.current = setTimeout(() => setVisible(false), HIDE_DELAY)
      }
    }

    function reveal() {
      setVisible(true)
      setScrolled(window.scrollY > SCROLLED_THRESHOLD)
      scheduleHide()
    }

    function onScroll() {
      reveal()
    }

    function onMouseMove(e) {
      if (e.clientY < REVEAL_ZONE) reveal()
    }

    reveal()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('mousemove', onMouseMove)
    const header = headerRef.current
    header?.addEventListener('focusin', reveal)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouseMove)
      header?.removeEventListener('focusin', reveal)
      clearTimeout(hideTimer.current)
    }
  }, [isOpen])

  return { scrolled, visible, headerRef }
}
