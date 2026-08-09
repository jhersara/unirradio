'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { emisorasAliadas } from '@/lib/data/homeContent'
import '@/styles/emisoras.css'

export default function EmisorasAliadas() {
  const radios = emisorasAliadas
    .filter((r) => r.active)
    .sort((a, b) => a.order - b.order)

  if (!radios.length) return null

  return (
    <section className="radio-section" id="emisoras">
      <h2 className="radio-titulo">Nuestras Emisoras Aliadas</h2>

      <div className="radio-grid">
        {radios.map((radio) => {
          const CardTag = radio.isExternal ? 'a' : Link
          const cardProps = radio.isExternal
            ? { href: radio.href, target: '_blank', rel: 'noopener noreferrer' }
            : { href: radio.href }

          return (
            <CardTag className="radio-card" key={radio.id} {...cardProps}>
              <Image
                src={radio.logo}
                alt={radio.name}
                width={240}
                height={140}
                style={{ objectFit: 'cover' }}
              />
              <span className="radio-card-overlay">
                <span className="radio-card-name">{radio.name}</span>
              </span>
            </CardTag>
          )
        })}
      </div>
    </section>
  )
}
