'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Carrusel basado en scroll nativo (CSS scroll-snap) en lugar de mover
 * "translateX" a mano con indices. Ventajas para este proyecto:
 *  - Swipe / touch funciona gratis en mobile (importante: "100% reactivo").
 *  - No hay saltos visuales al hacer loop del ultimo al primer slide.
 *  - El movimiento se siente nativo y fluido (animaciones "sutiles").
 *
 * Uso:
 *   const { trackRef, next, prev, pause, resume, activeIndex } =
 *     useScrollCarousel({ length: slides.length, autoPlay: true })
 *
 * En el JSX, el contenedor con overflow-x:auto + scroll-snap debe
 * recibir `ref={trackRef}`, y cada tarjeta debe tener `data-card`.
 */
export default function useScrollCarousel({
  length = 0,
  autoPlay = true,
  interval = 4500,
} = {}) {
  const trackRef = useRef(null)
  const timerRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const scrollToCard = useCallback((dir = 1) => {
    const el = trackRef.current
    if (!el) return

    const cards = el.querySelectorAll('[data-card]')
    if (!cards.length) return

    const styles = getComputedStyle(el)
    const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0
    const step = cards[0].offsetWidth + gap

    const isAtEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - step / 2
    const isAtStart = el.scrollLeft <= step / 2

    if (dir > 0 && isAtEnd) {
      el.scrollTo({ left: 0, behavior: 'smooth' })
      return
    }
    if (dir < 0 && isAtStart) {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })
      return
    }
    el.scrollBy({ left: step * dir, behavior: 'smooth' })
  }, [])

  const next = useCallback(() => scrollToCard(1), [scrollToCard])
  const prev = useCallback(() => scrollToCard(-1), [scrollToCard])

  const pause = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  const resume = useCallback(() => {
    if (!autoPlay || length <= 1) return
    pause()
    timerRef.current = setInterval(() => scrollToCard(1), interval)
  }, [autoPlay, interval, length, pause, scrollToCard])

  useEffect(() => {
    resume()
    return pause
  }, [resume, pause])

  // Detecta cual tarjeta esta activa para pintar los puntos/indicadores
  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const onScroll = () => {
      const cards = el.querySelectorAll('[data-card]')
      if (!cards.length) return
      const styles = getComputedStyle(el)
      const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0
      const step = cards[0].offsetWidth + gap
      const idx = Math.round(el.scrollLeft / step)
      setActiveIndex(Math.min(idx, cards.length - 1))
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [length])

  return { trackRef, next, prev, pause, resume, activeIndex }
}
