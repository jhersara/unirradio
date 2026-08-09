'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

// ---------------------------------------------------------------------
// Motor de audio para la barra flotante.
//
// El problema que soluciona este hook:
//   Cuando el AutoDJ le entrega la señal a un locutor en vivo (o al
//   reves), Centova Cast puede cortar brevemente el stream o cambiar
//   sus headers. El <audio> del navegador se queda "colgado" (stalled)
//   y no se recupera solo -> antes tocaba refrescar la pagina entera.
//
// La solucion: un "watchdog". Mientras el audio reproduce, cada evento
// `timeupdate` reinicia un cronometro de STALL_TIMEOUT ms. Si ese
// cronometro llega a cero (es decir, dejaron de llegar datos), se
// reasigna el `src` con un parametro anti-cache y se vuelve a pedir
// play() automaticamente, sin que el usuario tenga que hacer nada.
// ---------------------------------------------------------------------

const STALL_TIMEOUT = 4000 // ms sin señales de vida antes de reconectar
const MAX_RECONNECT_DELAY = 8000 // techo del backoff exponencial
const MAX_ATTEMPTS = 5 // reintentos automaticos antes de pedir accion manual

export default function useRadioPlayer(channels) {
  const audioRef = useRef(null)
  const stallTimerRef = useRef(null)
  const reconnectAttemptsRef = useRef(0)

  const [channelIndex, setChannelIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  // idle | loading | playing | reconnecting | error
  const [status, setStatus] = useState('idle')

  const channel = channels[channelIndex] ?? null

  const clearStallTimer = useCallback(() => {
    if (stallTimerRef.current) {
      clearTimeout(stallTimerRef.current)
      stallTimerRef.current = null
    }
  }, [])

  // Reconexion "dura": nuevo src (con cache-bust) + load() + play()
  const reconnect = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !channel) return

    if (reconnectAttemptsRef.current >= MAX_ATTEMPTS) {
      setStatus('error')
      setIsPlaying(false)
      return
    }

    setStatus('reconnecting')
    reconnectAttemptsRef.current += 1

    const baseUrl = channel.streamUrl.split('?')[0]
    const bust = baseUrl.includes('?') ? '&' : '?'
    audio.src = `${baseUrl}${bust}_=${Date.now()}`
    audio.load()

    audio.play().catch(() => {
      // Si el navegador bloquea el autoplay aqui, el usuario vera el
      // boton de "reintentar" (status === 'error' tras agotar intentos).
    })
  }, [channel])

  const armStallWatchdog = useCallback(() => {
    clearStallTimer()
    stallTimerRef.current = setTimeout(reconnect, STALL_TIMEOUT)
  }, [clearStallTimer, reconnect])

  const play = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !channel) return

    reconnectAttemptsRef.current = 0

    if (!audio.src) {
      audio.src = channel.streamUrl
    }

    setStatus('loading')
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setStatus('error'))
  }, [channel])

  const pause = useCallback(() => {
    audioRef.current?.pause()
    setIsPlaying(false)
    setStatus('idle')
    clearStallTimer()
  }, [clearStallTimer])

  const toggle = useCallback(() => {
    if (isPlaying) pause()
    else play()
  }, [isPlaying, pause, play])

  const selectChannel = useCallback(
    (index) => {
      reconnectAttemptsRef.current = 0
      setChannelIndex(((index % channels.length) + channels.length) % channels.length)
    },
    [channels.length]
  )

  const next = useCallback(() => selectChannel(channelIndex + 1), [channelIndex, selectChannel])
  const prev = useCallback(() => selectChannel(channelIndex - 1), [channelIndex, selectChannel])

  // Al cambiar de canal: si ya estaba sonando, carga y reproduce el nuevo de una.
  // El "if" de abajo evita que este efecto dispare una carga del stream apenas
  // se monta la pagina (antes de que el usuario le de play la primera vez).
  const isFirstChannelEffect = useRef(true)
  useEffect(() => {
    if (isFirstChannelEffect.current) {
      isFirstChannelEffect.current = false
      return
    }

    const audio = audioRef.current
    if (!audio || !channel) return

    audio.src = channel.streamUrl
    audio.load()

    if (isPlaying) {
      setStatus('loading')
      audio.play().catch(() => setStatus('error'))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelIndex])

  // Listeners del <audio>: aqui vive el watchdog anti-cuelgue
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onPlaying = () => {
      setStatus('playing')
      setIsPlaying(true)
      reconnectAttemptsRef.current = 0
      armStallWatchdog()
    }
    const onTimeUpdate = () => armStallWatchdog() // "sigo vivo", reinicia el cronometro
    const onWaiting = () => armStallWatchdog()
    const onStalled = () => armStallWatchdog()
    const onSuspend = () => armStallWatchdog()
    const onError = () => {
      clearStallTimer()
      const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, MAX_RECONNECT_DELAY)
      stallTimerRef.current = setTimeout(reconnect, delay)
    }

    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('stalled', onStalled)
    audio.addEventListener('suspend', onSuspend)
    audio.addEventListener('error', onError)

    return () => {
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('stalled', onStalled)
      audio.removeEventListener('suspend', onSuspend)
      audio.removeEventListener('error', onError)
      clearStallTimer()
    }
  }, [armStallWatchdog, clearStallTimer, reconnect])

  return {
    audioRef,
    channel,
    channelIndex,
    isPlaying,
    status,
    play,
    pause,
    toggle,
    next,
    prev,
    selectChannel,
  }
}
