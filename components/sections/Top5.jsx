'use client'

import Image from 'next/image'
import { IconPlayerPlayFilled } from '@tabler/icons-react'
import { top5 } from '@/lib/data/homeContent'
import '@/styles/top5.css'

export default function Top5() {
  const items = [...top5].sort((a, b) => a.order - b.order).slice(0, 5)

  if (!items.length) return null

  return (
    <section className="top5">
      <div className="top5-header">
        <div>
          <span className="top5-eyebrow">Tendencias</span>
          <h2 className="top5-titulo">Top 5</h2>
        </div>
        <span className="top5-subtitulo">Lo más escuchado esta semana</span>
      </div>

      <div className="top5-divider" />

      <div className="top5-grid">
        {items.map((track) => (
          <div className="top5-card" key={track.id}>
            <div className="top5-cover-wrap">
              <span className="top5-rank">{track.rank}</span>
              <div className="top5-cover">
                <Image
                  src={track.cover}
                  alt={`${track.title} - ${track.artist}`}
                  fill
                  sizes="(max-width: 640px) 40vw, 12vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
            </div>

            <div className="top5-info">
              <p className="top5-track-title">{track.title}</p>
              <button
                type="button"
                className="top5-play"
                aria-label={`Reproducir ${track.title}`}
              >
                <IconPlayerPlayFilled size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
