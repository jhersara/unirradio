'use client'

import Link from 'next/link'
import Image from 'next/image'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import useScrollCarousel from '@/lib/hooks/useScrollCarousel'
import { heroSlides } from '@/lib/data/homeContent'
import '@/styles/hero.css'

export default function HeroCarousel() {
  const slides = heroSlides
    .filter((s) => s.active)
    .sort((a, b) => a.order - b.order)

  const { trackRef, next, prev, pause, resume, activeIndex } =
    useScrollCarousel({ length: slides.length, autoPlay: true, interval: 6000 })

  if (!slides.length) return null

  return (
    <section
      className="hero"
      onMouseEnter={pause}
      onMouseLeave={resume}
      aria-label="Destacados"
    >
      {slides.length > 1 && (
        <button
          type="button"
          className="hero-arrow hero-arrow-left"
          onClick={prev}
          aria-label="Anterior"
        >
          <IconChevronLeft stroke={2.5} />
        </button>
      )}

      <div className="hero-track" ref={trackRef}>
        {slides.map((slide) => {
          const ButtonTag = slide.isExternal ? 'a' : Link
          const buttonProps = slide.isExternal
            ? { href: slide.buttonHref, target: '_blank', rel: 'noopener noreferrer' }
            : { href: slide.buttonHref }

          return (
            <article className="hero-card" data-card key={slide.id} tabIndex={0}>
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                sizes="(max-width: 640px) 90vw, (max-width: 992px) 48vw, 33vw"
                style={{ objectFit: 'cover' }}
                priority={slide.order === 1}
              />
              <div className="hero-overlay" />
              <div className="hero-content">
                <h2 className="hero-title">{slide.title}</h2>
                <p className="hero-subtitle">{slide.subtitle}</p>
                <p className="hero-description">{slide.description}</p>
                <ButtonTag className="hero-btn" {...buttonProps}>
                  {slide.buttonLabel}
                </ButtonTag>
              </div>
            </article>
          )
        })}
      </div>

      {slides.length > 1 && (
        <button
          type="button"
          className="hero-arrow hero-arrow-right"
          onClick={next}
          aria-label="Siguiente"
        >
          <IconChevronRight stroke={2.5} />
        </button>
      )}

      {slides.length > 1 && (
        <div className="hero-dots">
          {slides.map((s, i) => (
            <span
              key={s.id}
              className={`hero-dot ${i === activeIndex ? 'active' : ''}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
