/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * HeroProductShowcase: Cinema Display 100% Estable y Sólido.
 * Incorpora los 3 Efectos Premium:
 * 1. Haz de Luz Perimetral (Border Beam giratorio continuo).
 * 2. Aura Ambilight Respirante Fija (OLED Ambient Glow sin tambaleos).
 * 3. Lanzadores directos poco convencionales para probar software en producción.
 */
'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Zap,
  Power,
} from 'lucide-react'
import {
  CyberPlayIcon,
  CyberShopBagIcon,
  CyberPitchRadarIcon,
  RestoiaEngineIcon,
} from '@/components/ui/MagnificentIcons'
import LiveSystemLauncherButton from '@/components/ui/LiveSystemLauncherButton'
import { prefersReducedMotion } from '@/lib/motion'

type ShowcaseTab = 'video' | 'ecommerce' | 'turnos' | 'gestion'

interface TabConfig {
  id: ShowcaseTab
  label: string
  shortLabel: string
  icon: React.ReactNode
  url: string
  badge: string
  accent: 'cyan' | 'emerald' | 'amber'
}

const buildTabs = (t: any): TabConfig[] => [
  {
    id: 'turnos',
    label: t('showcase.tab_turnos'),
    shortLabel: t('showcase.tab_turnos_short'),
    accent: 'cyan',
    icon: (
      <CyberPitchRadarIcon
        size={15}
        className="text-cyan-500 dark:text-cyan-400 group-hover:text-cyan-400 drop-shadow-[0_0_6px_rgba(6,182,212,0.7)] shrink-0"
      />
    ),
    url: 'https://sportmanager.app/reservas',
    badge: t('showcase.badge_247'),
  },
  {
    id: 'ecommerce',
    label: t('showcase.tab_tienda'),
    shortLabel: t('showcase.tab_tienda_short'),
    accent: 'emerald',
    icon: (
      <CyberShopBagIcon
        size={15}
        className="text-emerald-500 dark:text-emerald-400 group-hover:text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.7)] shrink-0"
      />
    ),
    url: 'https://celstore.com/catalogo',
    badge: t('showcase.badge_0'),
  },
  {
    id: 'gestion',
    label: t('showcase.tab_gestion'),
    shortLabel: t('showcase.tab_gestion_short'),
    accent: 'amber',
    icon: (
      <RestoiaEngineIcon
        size={15}
        className="text-amber-500 dark:text-amber-400 group-hover:text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.7)] shrink-0"
      />
    ),
    url: 'https://restoai.com/panel-control',
    badge: t('showcase.badge_control'),
  },
  {
    id: 'video',
    label: t('showcase.tab_video'),
    shortLabel: t('showcase.tab_video_short'),
    accent: 'cyan',
    icon: (
      <CyberPlayIcon
        size={14}
        className="text-cyan-500 dark:text-cyan-400 group-hover:text-cyan-400 drop-shadow-[0_0_6px_rgba(6,182,212,0.7)] shrink-0"
      />
    ),
    url: 'https://exepaginasweb.com/demo-en-accion',
    badge: t('showcase.badge_video'),
  },
]

function getTabButtonClasses(tab: TabConfig, isActive: boolean): string {
  if (isActive) {
    if (tab.accent === 'emerald') {
      return 'bg-white dark:bg-emerald-950/70 text-emerald-950 dark:text-emerald-200 border-emerald-500 dark:border-emerald-400 shadow-md shadow-emerald-500/10 dark:shadow-[0_0_12px_rgba(16,185,129,0.35)] ring-1 ring-emerald-500/40'
    }
    if (tab.accent === 'amber') {
      return 'bg-white dark:bg-amber-950/70 text-amber-950 dark:text-amber-200 border-amber-500 dark:border-amber-400 shadow-md shadow-amber-500/10 dark:shadow-[0_0_12px_rgba(245,158,11,0.35)] ring-1 ring-amber-500/40'
    }
    return 'bg-white dark:bg-cyan-950/70 text-cyan-950 dark:text-cyan-200 border-cyan-500 dark:border-cyan-400 shadow-md shadow-cyan-500/10 dark:shadow-[0_0_12px_rgba(6,182,212,0.35)] ring-1 ring-cyan-500/40'
  }

  return 'bg-slate-100/90 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-800/90 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200 border-slate-300 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/20 shadow-xs'
}

export default function HeroProductShowcase({ className = '' }: Readonly<{ className?: string }>) {
  const { t } = useTranslation()
  const TABS = React.useMemo(() => buildTabs(t), [t])
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('turnos')
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(true)
  const [isCinemaMode, setIsCinemaMode] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [powerPhase, setPowerPhase] = useState<'on' | 'off'>('on')
  const [bootCycle, setBootCycle] = useState(0)
  const [hasSwitchedTab, setHasSwitchedTab] = useState(false)
  const powerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // guardrail-ok(useEffect): sync external/browser state
  useEffect(() => {
    setIsMounted(true)
    return () => {
      if (powerTimerRef.current) {
        clearTimeout(powerTimerRef.current)
      }
    }
  }, [])

  const triggerPowerCycle = useCallback(() => {
    if (prefersReducedMotion() || powerPhase === 'off') return
    setPowerPhase('off')
    if (powerTimerRef.current) {
      clearTimeout(powerTimerRef.current)
    }
    powerTimerRef.current = setTimeout(() => {
      setBootCycle((cycle) => cycle + 1)
      setPowerPhase('on')
    }, 320)
  }, [powerPhase])
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState('00:00')
  const [duration, setDuration] = useState('00:15')
  const [showControls, setShowControls] = useState(true)
  const [simulatedEvent, setSimulatedEvent] = useState<string | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentTab: TabConfig = TABS.find((t) => t.id === activeTab) ?? (TABS[0] as TabConfig)

  const triggerSimulation = useCallback(
    (tab: ShowcaseTab) => {
      if (tab === 'turnos') {
        setSimulatedEvent(t('showcase.sim_event_turnos'))
      } else if (tab === 'ecommerce') {
        setSimulatedEvent(t('showcase.sim_event_ecommerce'))
      } else if (tab === 'gestion') {
        setSimulatedEvent(t('showcase.sim_event_gestion'))
      }
    },
    [t]
  )

  // Temporizador para auto-ocultar controles tras 4 segundos de inactividad
  const resetControlsTimer = useCallback(() => {
    setShowControls(true)
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current)
    }
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false)
      }, 4000)
    }
  }, [isPlaying])

  // Iniciar auto-ocultado al reproducir o cambiar a la pestaña de video
  // guardrail-ok(useEffect): sync external/browser state
  useEffect(() => {
    if (activeTab === 'video') {
      if (isPlaying) {
        resetControlsTimer()
      } else {
        setShowControls(true)
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current)
        }
      }
    }
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    }
  }, [activeTab, isPlaying, resetControlsTimer])

  // 1. Play / Pause
  const togglePlay = useCallback(() => {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
      setShowControls(true)
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    } else {
      void videoRef.current.play().catch(() => {})
      setIsPlaying(true)
      resetControlsTimer()
    }
  }, [isPlaying, resetControlsTimer])

  // 2. Mute / Unmute
  const toggleMute = useCallback(() => {
    if (!videoRef.current) return
    const nextMuted = !isMuted
    videoRef.current.muted = nextMuted
    setIsMuted(nextMuted)
    resetControlsTimer()
  }, [isMuted, resetControlsTimer])

  // 3. Time Update & Scrubbing
  const handleTimeUpdate = () => {
    if (!videoRef.current) return
    const cur = videoRef.current.currentTime
    const dur = videoRef.current.duration || 15
    setProgress((cur / dur) * 100)

    const curM = Math.floor(cur / 60)
    const curS = Math.floor(cur % 60)
    const durM = Math.floor(dur / 60)
    const durS = Math.floor(dur % 60)

    setCurrentTime(`${curM.toString().padStart(2, '0')}:${curS.toString().padStart(2, '0')}`)
    if (!Number.isNaN(dur)) {
      setDuration(`${durM.toString().padStart(2, '0')}:${durS.toString().padStart(2, '0')}`)
    }
  }

  // Cerrar Modo Cine con tecla Escape y bloquear scroll del body
  // guardrail-ok(useEffect): sync external/browser state
  useEffect(() => {
    if (!isCinemaMode) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCinemaMode(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isCinemaMode])

  // Autoplay del video al montar o cambiar de pestaña
  // guardrail-ok(useEffect): sync external/browser state
  useEffect(() => {
    if (activeTab === 'video' && videoRef.current) {
      videoRef.current.defaultMuted = true
      videoRef.current.muted = isMuted
      const playPromise = videoRef.current.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setVideoLoaded(true)
            setVideoError(false)
          })
          .catch(() => {
            // Autoplay esperando interacción del usuario
          })
      }
    }
  }, [activeTab, isMuted])

  return (
    <>
      {/* Contenedor principal: 100% ESTABLE Y SÓLIDO (Cero tambaleos) */}
      <div
        data-product-showcase="true"
        className={`group relative w-full max-w-xl lg:max-w-2xl mx-auto ${className}`}
      >
        {/* EFECTO 1: AURA AMBILIGHT SINCRONIZADA CON EL ENCENDIDO CRT */}
        <div
          key={`ambilight-${bootCycle}`}
          data-ambilight="true"
          className={`absolute -inset-5 sm:-inset-7 rounded-3xl blur-3xl pointer-events-none ${
            powerPhase === 'on'
              ? 'fx-tv-ambilight-ignite transition-colors duration-1000'
              : 'opacity-0 scale-75 transition-all duration-200'
          }`}
          style={{
            background:
              activeTab === 'ecommerce'
                ? 'radial-gradient(circle at 50% 50%, rgba(16,185,129,0.35), rgba(6,182,212,0.15), transparent 70%)'
                : activeTab === 'turnos'
                  ? 'radial-gradient(circle at 50% 50%, rgba(6,182,212,0.35), rgba(59,130,246,0.15), transparent 70%)'
                  : activeTab === 'gestion'
                    ? 'radial-gradient(circle at 50% 50%, rgba(245,158,11,0.35), rgba(217,70,239,0.15), transparent 70%)'
                    : 'radial-gradient(circle at 50% 50%, rgba(16,185,129,0.4), rgba(6,182,212,0.2), transparent 70%)',
          }}
        />

        {/* Haz horizontal inicial estilo tubo CRT / monitor broadcast */}
        {powerPhase === 'on' && (
          <div key={`beam-${bootCycle}`} aria-hidden="true" className="fx-tv-beam-line" />
        )}

        {/* EFECTO 2: BORDER BEAM (Haz de luz perimetral continuo de 1px ultra-fino) */}
        <div
          key={`tv-chassis-${bootCycle}`}
          data-tv-power={powerPhase}
          className={`relative rounded-2xl p-px overflow-hidden shadow-[0_25px_65px_rgba(0,0,0,0.85)] ${
            powerPhase === 'on' ? 'fx-tv-power-on' : 'fx-tv-power-off'
          }`}
        >
          {/* Haz láser girando por el perímetro */}
          <div
            className="absolute inset-[-150%] animate-[spin_5s_linear_infinite] pointer-events-none"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0 315deg, rgba(16,185,129,0.75) 342deg, rgba(6,182,212,0.9) 360deg)',
            }}
          />

          {/* Chasis Interior Fijo de Titanio / Cristal */}
          <div className="relative rounded-[15px] bg-slate-100 dark:bg-[#060a14] border border-slate-200/75 dark:border-white/[0.07] overflow-hidden shadow-2xl transition-colors">
            {/* Destello de fósforo y barrido raster en el encendido */}
            {powerPhase === 'on' && (
              <>
                <div
                  aria-hidden="true"
                  className="fx-tv-phosphor-flash pointer-events-none absolute inset-0 z-30 rounded-[inherit]"
                />
                <div
                  aria-hidden="true"
                  className="fx-tv-scan-sweep pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
                />
              </>
            )}
            {/* Barra superior de navegador estilo Chrome/Safari */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-200/80 dark:bg-[#0a0f1d] border-b border-slate-200/80 dark:border-white/[0.07] font-mono text-xs select-none transition-colors">
              {/* Botones de ventana */}
              <div className="flex items-center gap-2">
                <span className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/90 inline-block shadow-xs" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/90 inline-block shadow-xs" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/90 inline-block shadow-xs" />
                </span>
                <div className="hidden sm:flex items-center gap-1.5 ml-2 px-3 py-1 rounded-md bg-white dark:bg-black/60 border border-slate-300 dark:border-white/10 text-[11px] text-slate-700 dark:text-slate-300 shadow-xs">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="truncate max-w-50">{currentTab.url}</span>
                </div>
              </div>

              {/* Badges y Modo Cine */}
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                  {currentTab.badge}
                </span>

                {/* Botón de Modo Cine */}
                <button
                  type="button"
                  onClick={() => setIsCinemaMode(true)}
                  title={t('showcase.cinema_mode')}
                  className="hidden sm:flex items-center gap-1 p-1 px-2 rounded-md bg-white/80 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/10 transition-colors text-[10px] font-mono cursor-pointer shadow-xs"
                >
                  <Maximize2 className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                  <span>{t('showcase.cinema')}</span>
                </button>

                {/* Botón Power-Cycle para repetir encendido CRT */}
                <button
                  type="button"
                  onClick={triggerPowerCycle}
                  data-tv-power-btn="true"
                  title="Reiniciar encendido del monitor"
                  aria-label="Reiniciar encendido del monitor"
                  className="flex items-center justify-center p-1 px-1.5 rounded-md bg-white/80 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 transition-colors cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                >
                  <Power
                    className={`w-3 h-3 transition-colors ${
                      powerPhase === 'on'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-500 animate-pulse'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Selector de Soluciones / Pestañas con separación física y contornos nítidos */}
            <div
              role="tablist"
              aria-label={t('showcase.tabs_aria')}
              className="grid grid-cols-4 gap-1.5 sm:gap-2 p-1.5 sm:p-2 bg-slate-200/90 dark:bg-black/75 border-b border-slate-300 dark:border-white/10 text-xs font-mono transition-colors"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(tab.id)
                      setHasSwitchedTab(true)
                      setSimulatedEvent(null)
                    }}
                    className={`group relative py-2 sm:py-2.5 px-1.5 sm:px-2 text-center transition-all duration-150 cursor-pointer flex items-center justify-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl border font-mono font-medium ${getTabButtonClasses(
                      tab,
                      isActive
                    )}`}
                  >
                    <span>{tab.icon}</span>
                    <span className="sm:hidden text-[10px] font-bold tracking-tight truncate">
                      {tab.shortLabel}
                    </span>
                    <span className="hidden sm:inline text-[11px] tracking-tight truncate">
                      {tab.label}
                    </span>
                    {isActive && (
                      <span
                        className={`absolute -bottom-0.5 inset-x-2 h-0.5 rounded-full ${
                          tab.accent === 'emerald'
                            ? 'bg-emerald-500 dark:bg-emerald-400'
                            : tab.accent === 'amber'
                              ? 'bg-amber-500 dark:bg-amber-400'
                              : 'bg-cyan-500 dark:bg-cyan-400'
                        }`}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Área de Visualización Principal (16:9 NATIVO 1080p) */}
            <div className="relative aspect-video bg-black overflow-hidden">
              {hasSwitchedTab && (
                <div
                  key={`tune-${activeTab}`}
                  aria-hidden="true"
                  className="fx-tv-channel-tune pointer-events-none absolute inset-0 z-30"
                />
              )}
              <AnimatePresence mode="wait">
                {/* PESTAÑA 1: VIDEO DEMO */}
                {activeTab === 'video' && (
                  <motion.div
                    key="tab-video"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden"
                    onMouseMove={resetControlsTimer}
                    onMouseEnter={resetControlsTimer}
                    onTouchStart={resetControlsTimer}
                  >
                    <video
                      ref={videoRef}
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      poster="/assets/noema-consultora.webp"
                      preload={activeTab === 'video' ? 'metadata' : 'none'}
                      onClick={togglePlay}
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedData={() => {
                        setVideoLoaded(true)
                        setVideoError(false)
                      }}
                      onCanPlay={() => {
                        setVideoLoaded(true)
                        setVideoError(false)
                      }}
                      style={{
                        imageRendering: '-webkit-optimize-contrast',
                        transform: 'translateZ(0)',
                        backfaceVisibility: 'hidden',
                      }}
                      className={`w-full h-full object-cover cursor-pointer ${videoError ? 'hidden' : 'block'}`}
                    >
                      <source src="/assets/videos/hero-bg.mp4" type="video/mp4" />
                    </video>

                    {/* Fallback si el video no carga */}
                    {videoError && (
                      <div className="relative w-full h-full flex flex-col justify-between p-6 bg-linear-to-br from-slate-950 via-[#071022] to-slate-900 text-left overflow-hidden">
                        <Image
                          src="/assets/noema-consultora.webp"
                          alt="Demostración de sistemas a medida"
                          fill
                          priority
                          className="object-cover opacity-45 mix-blend-luminosity"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />

                        <div className="relative z-10 flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded bg-black/70 border border-cyan-400/30 text-cyan-300 font-mono text-[10px] uppercase tracking-wider backdrop-blur-md flex items-center gap-1.5 shadow-lg">
                            <Zap className="w-3 h-3 text-cyan-400 animate-pulse" />
                            <span>SISTEMA EN TIEMPO REAL // 60 FPS</span>
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" /> LISTO PARA TU MARCA
                          </span>
                        </div>

                        <div className="relative z-10 space-y-2">
                          <div className="inline-flex items-center gap-2 p-2 px-3 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs font-mono backdrop-blur-md">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>+$1,399 USD Cobro Aprobado · Directo a tu banco</span>
                          </div>

                          <h4 className="text-xl sm:text-2xl font-bold font-montserrat text-white tracking-tight drop-shadow-md">
                            Tu Próxima Web: Rápida, Exclusiva y Optimizada para Vender
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed drop-shadow">
                            Desarrollo a medida sin cuotas de alquiler mensual.
                          </p>
                        </div>

                        <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/10 text-[11px] font-mono text-slate-400">
                          <span>/public/assets/videos/hero-bg.mp4</span>
                          <span className="text-cyan-400 font-bold">4K READY</span>
                        </div>
                      </div>
                    )}

                    {/* Controles cinemáticos flotantes & ecualizador */}
                    {!videoError && videoLoaded && (
                      <div
                        className={`absolute inset-x-0 bottom-0 z-20 p-3 sm:p-4 bg-linear-to-t from-black/90 via-black/40 to-transparent flex flex-col gap-2 transition-all duration-500 ease-out ${
                          showControls
                            ? 'opacity-100 translate-y-0 pointer-events-auto'
                            : 'opacity-0 translate-y-3 pointer-events-none'
                        }`}
                      >
                        {/* Barra de progreso de video */}
                        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-linear-to-r from-emerald-400 to-cyan-400 transition-all duration-150"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs font-mono text-white">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={togglePlay}
                              aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                            >
                              {isPlaying ? (
                                <Pause className="w-3.5 h-3.5" />
                              ) : (
                                <Play className="w-3.5 h-3.5 ml-0.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={toggleMute}
                              aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                              className="flex items-center gap-1.5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                            >
                              {isMuted ? (
                                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                              {!isMuted && isPlaying && (
                                <span className="flex items-end gap-0.5 h-3">
                                  <span className="w-0.5 h-2 bg-emerald-400 animate-pulse" />
                                  <span className="w-0.5 h-3 bg-emerald-400 animate-pulse" />
                                  <span className="w-0.5 h-1.5 bg-emerald-400 animate-pulse" />
                                </span>
                              )}
                            </button>

                            <span className="text-[11px] text-slate-300">
                              {currentTime} / {duration}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-cyan-300 uppercase tracking-widest font-bold">
                              ULTRA HD
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsCinemaMode(true)}
                              aria-label="Pantalla completa"
                              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* PESTAÑA 2: TIENDA ONLINE REAL */}
                {activeTab === 'ecommerce' && (
                  <motion.div
                    key="tab-ecommerce"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative w-full h-full overflow-hidden"
                  >
                    <Image
                      src="/portfolio/celstore.webp"
                      alt="Catálogo y tienda online de alta conversión"
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 672px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/20" />
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-white bg-black/60 p-2.5 sm:p-3 rounded-xl border border-white/15 backdrop-blur-md">
                      <div>
                        <div className="font-bold text-emerald-400">CelStore · E-Commerce 3D</div>
                        <div className="text-[11px] text-slate-300">
                          {t('showcase.celstore_desc')}
                        </div>
                      </div>
                      <LiveSystemLauncherButton
                        label={t('showcase.try_celstore')}
                        href="https://multi-tiendas-celphone.vercel.app"
                        icon={<CyberShopBagIcon size={14} />}
                        color="emerald"
                        surface="dark"
                        compact
                      />
                    </div>
                  </motion.div>
                )}

                {/* PESTAÑA 3: TURNOS & CITAS (PÁDEL / SPORTMANAGER) */}
                {activeTab === 'turnos' && (
                  <motion.div
                    key="tab-turnos"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative w-full h-full overflow-hidden"
                  >
                    <Image
                      src="/portfolio/sportmanager.webp"
                      alt={t('showcase.alt_padel')}
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 672px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/20" />
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-white bg-black/60 p-2.5 sm:p-3 rounded-xl border border-cyan-500/30 backdrop-blur-md">
                      <div>
                        <div className="font-bold text-cyan-400">{t('showcase.padel_title')}</div>
                        <div className="text-[11px] text-slate-300">{t('showcase.padel_desc')}</div>
                      </div>
                      <LiveSystemLauncherButton
                        label={t('showcase.try_padel_live')}
                        href="https://sportmanager-playhub.vercel.app"
                        icon={<CyberPitchRadarIcon size={14} />}
                        color="cyan"
                        surface="dark"
                        compact
                      />
                    </div>
                  </motion.div>
                )}

                {/* PESTAÑA 4: GESTIÓN GASTRONÓMICA & SERVICIOS */}
                {activeTab === 'gestion' && (
                  <motion.div
                    key="tab-gestion"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative w-full h-full overflow-hidden"
                  >
                    <Image
                      src="/portfolio/restoai-v2.webp"
                      alt={t('showcase.alt_gestion')}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 672px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/20" />
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-white bg-black/60 p-2.5 sm:p-3 rounded-xl border border-white/15 backdrop-blur-md">
                      <div>
                        <div className="font-bold text-amber-400">{t('showcase.resto_title')}</div>
                        <div className="text-[11px] text-slate-300">{t('showcase.resto_desc')}</div>
                      </div>
                      <LiveSystemLauncherButton
                        label={t('showcase.try_resto')}
                        href="https://kobe-sand.vercel.app/"
                        icon={<RestoiaEngineIcon size={14} />}
                        color="amber"
                        surface="dark"
                        compact
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Micro-Simulador Transaccional en Vivo (1-Clic In-Situ) */}
              {activeTab !== 'video' && (
                <div
                  data-live-simulator="true"
                  className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
                >
                  <button
                    type="button"
                    onClick={() => triggerSimulation(activeTab)}
                    className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/85 hover:bg-slate-900 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-bold shadow-lg backdrop-blur-md transition-all cursor-pointer"
                  >
                    <Zap className="w-3 h-3 text-cyan-400" />
                    <span>
                      {activeTab === 'turnos'
                        ? t('showcase.sim_turno')
                        : activeTab === 'ecommerce'
                          ? t('showcase.sim_cobro')
                          : t('showcase.sim_comanda')}
                    </span>
                  </button>

                  {simulatedEvent && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="pointer-events-auto px-2.5 py-1 rounded-lg bg-emerald-950/90 border border-emerald-400/50 text-emerald-200 font-mono text-[10px] font-semibold shadow-lg backdrop-blur-md"
                    >
                      {simulatedEvent}
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {/* Pie de la pantalla con mensaje de confianza */}
            <div className="px-4 py-2.5 bg-[#070b14] border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span className="flex items-center gap-2 text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
                <span>{t('showcase_prod.live_systems')}</span>
              </span>
              <span className="text-emerald-400 font-semibold">ExePaginasWeb © 2025</span>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DE MODO CINE A PANTALLA COMPLETA (Portal sobre document.body para evitar stacking contexts) */}
      {isMounted &&
        createPortal(
          <AnimatePresence>
            {isCinemaMode && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCinemaMode(false)}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-2xl"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-5xl rounded-2xl bg-[#070b14] border border-white/20 shadow-2xl overflow-hidden"
                >
                  <div className="flex items-center justify-between px-5 py-3 bg-[#0a0f1d] border-b border-white/10 font-mono text-xs">
                    <span className="text-white font-bold flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      {t('showcase.cinema_header')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsCinemaMode(false)}
                      className="flex items-center gap-1.5 px-3 py-1 rounded bg-white/10 text-white hover:bg-white/20 font-mono text-xs cursor-pointer"
                    >
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>{t('showcase.cinema_exit')}</span>
                    </button>
                  </div>

                  <div className="relative aspect-video bg-black">
                    {activeTab === 'video' ? (
                      <video
                        autoPlay
                        loop
                        controls
                        muted={isMuted}
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      >
                        <source src="/assets/videos/hero-bg.mp4" type="video/mp4" />
                      </video>
                    ) : (
                      <Image
                        src={
                          activeTab === 'ecommerce'
                            ? '/portfolio/celstore.webp'
                            : activeTab === 'turnos'
                              ? '/portfolio/sportmanager.webp'
                              : activeTab === 'gestion'
                                ? '/portfolio/restoai-v2.webp'
                                : '/assets/noema-consultora.webp'
                        }
                        alt="Demostración a pantalla completa"
                        fill
                        className="object-contain"
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
