'use client'

import Image from 'next/image'
import {
  IconArrowsShuffle,
  IconPlayerTrackPrevFilled,
  IconPlayerTrackNextFilled,
  IconPlayerPlayFilled,
  IconPlayerPauseFilled,
  IconDeviceTv,
  IconRefresh,
} from '@tabler/icons-react'
import useRadioPlayer from '@/lib/hooks/useRadioPlayer'
import { radioChannels } from '@/lib/data/radioChannels'
import '@/styles/player.css'

const STATUS_LABEL = {
  idle: 'En pausa',
  loading: 'Conectando…',
  playing: 'En vivo',
  reconnecting: 'Reconectando…',
  error: 'No se pudo conectar · toca reintentar',
}

export default function FloatingPlayer() {
  const { audioRef, channel, isPlaying, status, toggle, next, prev, play } =
    useRadioPlayer(radioChannels)

  if (!channel) return null

  const isBusy = status === 'loading' || status === 'reconnecting'
  const hasError = status === 'error'

  return (
    <div className="player-bar">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} preload="none" />

      <div className="player-info">
        <div className="player-logo">
          <Image
            src={channel.logo}
            alt={channel.name}
            fill
            sizes="42px"
            style={{ objectFit: 'cover' }}
          />
          {isBusy && <span className="player-logo-ring" />}
        </div>

        <div className="player-text">
          <span className="player-station">{channel.name}</span>
          <span className={`player-status ${hasError ? 'is-error' : ''}`}>
            {isPlaying && <span className="player-live-dot" />}
            {STATUS_LABEL[status]}
          </span>
        </div>
      </div>

      <div className="player-controls">
        <button
          type="button"
          className="player-btn-ghost player-hide-sm"
          aria-label="Aleatorio"
          title="Próximamente"
        >
          <IconArrowsShuffle size={18} />
        </button>

        <button
          type="button"
          className="player-btn-ghost"
          onClick={prev}
          aria-label="Emisora anterior"
        >
          <IconPlayerTrackPrevFilled size={18} />
        </button>

        <button
          type="button"
          className={`player-btn-main ${isBusy ? 'is-busy' : ''}`}
          onClick={hasError ? play : toggle}
          aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
        >
          {hasError ? (
            <IconRefresh size={20} />
          ) : isPlaying ? (
            <IconPlayerPauseFilled size={20} />
          ) : (
            <IconPlayerPlayFilled size={20} />
          )}
        </button>

        <button
          type="button"
          className="player-btn-ghost"
          onClick={next}
          aria-label="Siguiente emisora"
        >
          <IconPlayerTrackNextFilled size={18} />
        </button>

        <button
          type="button"
          className="player-btn-ghost player-hide-sm"
          aria-label="Escuchar en otro dispositivo"
          title="Próximamente"
        >
          <IconDeviceTv size={18} />
        </button>
      </div>
    </div>
  )
}
