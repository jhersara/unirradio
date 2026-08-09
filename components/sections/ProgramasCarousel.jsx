'use client'

import Link from 'next/link'
import Image from 'next/image'
import { IconChevronLeft, IconChevronRight, IconPlayerPlayFilled } from '@tabler/icons-react'
import useScrollCarousel from '@/lib/hooks/useScrollCarousel'
import { programas } from '@/lib/data/homeContent'
import '@/styles/programas.css'

export default function ProgramasCarousel() {
  const items = programas
    .filter((p) => p.active)
    .sort((a, b) => a.order - b.order)

  const { trackRef, next, prev, pause, resume } = useScrollCarousel({
    length: items.length,
    autoPlay: true,
    interval: 5000,
  })

  if (!items.length) return null

  return (
    <section className="programas" onMouseEnter={pause} onMouseLeave={resume}>
      <div className="programas-header">
        <div>
          <span className="programas-eyebrow">Nuestro contenido</span>
          <h2 className="programas-titulo">Programas</h2>
        </div>

        {items.length > 1 && (
          <div className="programas-nav">
            <button type="button" onClick={prev} aria-label="Anterior">
              <IconChevronLeft stroke={2.5} />
            </button>
            <button type="button" onClick={next} aria-label="Siguiente">
              <IconChevronRight stroke={2.5} />
            </button>
          </div>
        )}
      </div>

      <div className="programas-track" ref={trackRef}>
        {items.map((programa) => (
          <Link
            href={programa.href}
            className="programa-card"
            data-card
            key={programa.id}
          >
            <div className="programa-cover">
              <Image
                src={programa.cover}
                alt={programa.title}
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 992px) 25vw, 16vw"
                style={{ objectFit: 'cover' }}
              />
              <span className="programa-play">
                <IconPlayerPlayFilled size={18} />
              </span>
            </div>
            <p className="programa-title">{programa.title}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
