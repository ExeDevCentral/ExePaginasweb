/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * LinuxPage (/linux):
 * Consola funcional e interactiva de Infraestructura Linux Empresarial:
 * - Cero bloques de texto tipo diario: telemetría instantánea + arquitectura master-detail interactiva.
 * - Superficies Linear/Vercel (hairlines 1px, inner highlight, SpotlightCard, BorderBeam focal,
 *   DecodeText, Magnetic, StretchyPillTabs, KineticNumber y KineticStage).
 */
'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  Terminal,
  Server,
  Cpu,
  HardDrive,
  WifiOff,
  Check,
  Calculator,
  ArrowUpRight,
  Lock,
  Activity,
  CheckCircle2,
  XCircle,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Printer,
  Usb,
} from 'lucide-react'
import SiteHeader from '@/components/layout/SiteHeader'
import ContactSection from '@/components/landing/ContactSection'
import Footer from '@/components/layout/Footer'
import { smoothScrollTo } from '@/components/shared/scrollUtils'
import { getWhatsAppUrl } from '@/core/utils/whatsappUtils'
import { trackEvent } from '@/core/analytics/trackEvent'
import {
  LINUX_EXTRA_PC_PRICE,
  MAINTENANCE_PLANS,
  NEW_PC_BENCHMARK,
  UNIFIED_PRICING,
} from '@/shared/pricing-catalog'
import { KineticNumber, KineticStage, MaskReveal, StretchyPillTabs } from '@/shared/kineticMotion'
import {
  BorderBeam,
  DecodeText,
  LaserCircuitOverlay,
  LaserSeamLine,
  Magnetic,
  SpotlightCard,
} from '@/components/fx'

type StationId = 'catalogo-linux' | 'simulador-ahorro' | 'consola-tecnica' | 'planes-linux'
type SnippetKey = 'pos' | 'fleet' | 'lan'
type LinuxModuleId = 'kiosk-pos' | 'pc-rescue' | 'lan-node' | 'ssh-guard'

const LINUX_STATION_IDS: readonly StationId[] = [
  'catalogo-linux',
  'simulador-ahorro',
  'consola-tecnica',
  'planes-linux',
] as const

const PC_QUICK_STOPS = [1, 4, 10, 20] as const

interface LinuxStation {
  id: StationId
  num: string
  heroLabel: string
  dockLabel: string
  mobileLabel: string
}

interface KernelSnippet {
  label: string
  path: string
  lines: string[]
}

interface LinuxModuleItem {
  id: LinuxModuleId
  code: string
  shortName: string
  title: string
  subtitle: string
  metricValue: string
  metricLabel: string
  statusTag: string
  icon: React.ElementType
  specs: string[]
  quoteHref: string
  telemetryRows: readonly { k: string; v: string; ok?: boolean }[]
}

export default function LinuxPage() {
  const { t } = useTranslation()
  const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS')
  const [selectedModuleId, setSelectedModuleId] = useState<LinuxModuleId>('kiosk-pos')
  const [pcCount, setPcCount] = useState<number>(4)
  const [osMode, setOsMode] = useState<'linux' | 'comercial'>('linux')
  const [snippetKey, setSnippetKey] = useState<SnippetKey>('pos')
  const [activeStationIdx, setActiveStationIdx] = useState<number>(0)
  const [isDockVisible, setIsDockVisible] = useState<boolean>(false)

  const linuxStations: readonly LinuxStation[] = useMemo(
    () => [
      {
        id: 'catalogo-linux',
        num: '01',
        heroLabel: t('linux_page.station_1_hero'),
        dockLabel: t('linux_page.station_1_dock'),
        mobileLabel: t('linux_page.station_1_mobile'),
      },
      {
        id: 'simulador-ahorro',
        num: '02',
        heroLabel: t('linux_page.station_2_hero'),
        dockLabel: t('linux_page.station_2_dock'),
        mobileLabel: t('linux_page.station_2_mobile'),
      },
      {
        id: 'consola-tecnica',
        num: '03',
        heroLabel: t('linux_page.station_3_hero'),
        dockLabel: t('linux_page.station_3_dock'),
        mobileLabel: t('linux_page.station_3_mobile'),
      },
      {
        id: 'planes-linux',
        num: '04',
        heroLabel: t('linux_page.station_4_hero'),
        dockLabel: t('linux_page.station_4_dock'),
        mobileLabel: t('linux_page.station_4_mobile'),
      },
    ],
    [t]
  )

  const kernelSnippets: Record<SnippetKey, KernelSnippet> = useMemo(
    () => ({
      pos: {
        label: 'tty1:pos-kiosk',
        path: '/etc/udev/rules.d/99-escpos.rules',
        lines: [
          t('linux_page.snippet_pos_comment_1'),
          'SUBSYSTEM=="usb", ATTR{idVendor}=="04b8", MODE="0660", GROUP="lp", SYMLINK+="escpos0"',
          t('linux_page.snippet_pos_comment_2'),
          'ExecStart=/usr/bin/cage -s -- chromium --kiosk --noerrdialogs --app=https://pos.local',
        ],
      },
      fleet: {
        label: 'tty2:zram-fleet',
        path: '/etc/systemd/zram-generator.conf',
        lines: [
          t('linux_page.snippet_fleet_comment_1'),
          '[zram0] zram-size = ram / 2 | compression-algorithm = zstd',
          t('linux_page.snippet_fleet_comment_2'),
          'timeshift --create --comments "Nightly Atomic Point" --scripted',
        ],
      },
      lan: {
        label: 'tty3:lan-postgres',
        path: '/etc/systemd/system/exe-outbox-sync.service',
        lines: [
          t('linux_page.snippet_lan_comment_1'),
          'pg_isready -h 127.0.0.1 -p 5432 && systemctl status exe-outbox-sync.service',
          t('linux_page.snippet_lan_comment_2'),
          '64 bytes from 192.168.1.10 (pos-server.local): icmp_seq=1 ttl=64 time=0.19 ms',
        ],
      },
    }),
    [t]
  )

  const linuxModules: readonly LinuxModuleItem[] = useMemo(
    () => [
      {
        id: 'kiosk-pos',
        code: 'SRV-LNX-01',
        shortName: 'POS Quiosco',
        title: t('linux_page.srv_1_title'),
        subtitle: t('linux_page.srv_1_subtitle'),
        metricValue: '4.5s',
        metricLabel: 'Tiempo de encendido',
        statusTag: 'PUNTO DE VENTA',
        icon: Terminal,
        specs: [
          t('linux_page.srv_1_spec_1'),
          t('linux_page.srv_1_spec_2'),
          t('linux_page.srv_1_spec_3'),
        ],
        quoteHref: '/cotizador?plan=linux&type=linux-pos',
        telemetryRows: [
          { k: 'systemd-boot', v: '4.5s determinista', ok: true },
          { k: '/dev/escpos0', v: 'USB térmica fija (udev)', ok: true },
          { k: 'wayland-cage', v: 'Sesión de caja restringida', ok: true },
          { k: 'auto-updates', v: 'Fuera del horario pico', ok: true },
        ],
      },
      {
        id: 'pc-rescue',
        code: 'SRV-LNX-02',
        shortName: 'Rescate Flota',
        title: t('linux_page.srv_2_title'),
        subtitle: t('linux_page.srv_2_subtitle'),
        metricValue: '480 MB',
        metricLabel: 'Memoria al iniciar',
        statusTag: 'SIN LICENCIA DE SO',
        icon: Cpu,
        specs: [
          t('linux_page.srv_2_spec_1'),
          t('linux_page.srv_2_spec_2'),
          t('linux_page.srv_2_spec_3'),
        ],
        quoteHref: '/cotizador?plan=linux&type=linux-pos',
        telemetryRows: [
          { k: 'mem.idle', v: '480 MB / 8192 MB (5.8%)', ok: true },
          { k: 'zram-zstd', v: 'Compresión activa 2x', ok: true },
          { k: 'license.fee', v: '$0 anuales (OS + AV)', ok: true },
          { k: 'hw.compatibility', v: 'Se valida según cada equipo', ok: true },
        ],
      },
      {
        id: 'lan-node',
        code: 'SRV-LNX-03',
        shortName: 'Nodo LAN SQL',
        title: t('linux_page.srv_3_title'),
        subtitle: t('linux_page.srv_3_subtitle'),
        metricValue: '0.4ms',
        metricLabel: 'Respuesta en red local',
        statusTag: 'RED LOCAL',
        icon: Server,
        specs: [
          t('linux_page.srv_3_spec_1'),
          t('linux_page.srv_3_spec_2'),
          t('linux_page.srv_3_spec_3'),
        ],
        quoteHref: '/cotizador?plan=linux&type=edge-server',
        telemetryRows: [
          { k: 'postgresql.15', v: '127.0.0.1:5432 · ONLINE', ok: true },
          { k: 'lan.rtt', v: '0.19ms – 0.40ms cableado', ok: true },
          { k: 'wan.failover', v: 'Servicios locales sin conexión WAN', ok: true },
          { k: 'cloud.outbox', v: 'Sync automática al reconectar', ok: true },
        ],
      },
      {
        id: 'ssh-guard',
        code: 'SRV-LNX-04',
        shortName: 'Guardia & USB',
        title: t('linux_page.srv_4_title'),
        subtitle: t('linux_page.srv_4_subtitle'),
        metricValue: '3 min',
        metricLabel: 'Recuperación desde USB',
        statusTag: 'RESPALDO LOCAL',
        icon: HardDrive,
        specs: [
          t('linux_page.srv_4_spec_1'),
          t('linux_page.srv_4_spec_2'),
          t('linux_page.srv_4_spec_3'),
        ],
        quoteHref: '/cotizador?plan=linux&type=linux-pos',
        telemetryRows: [
          { k: 'live-usb.img', v: 'Pendrive físico en mano', ok: true },
          { k: 'wireguard.wg0', v: 'Túnel cifrado Ed25519', ok: true },
          { k: 'nftables.fw', v: 'Drop-all entrante activo', ok: true },
          { k: 'smartd.nvme', v: 'Alerta temprana de disco', ok: true },
        ],
      },
    ],
    [t]
  )

  const activeModule = useMemo(
    () => linuxModules.find((m) => m.id === selectedModuleId) ?? linuxModules[0]!,
    [linuxModules, selectedModuleId]
  )

  const heroNavRef = useRef<HTMLDivElement | null>(null)
  const linuxZoneRef = useRef<HTMLDivElement | null>(null)
  const programmaticScrollUntilRef = useRef<number>(0)

  const jumpToStation = useCallback((idx: number) => {
    const safeIdx =
      ((idx % LINUX_STATION_IDS.length) + LINUX_STATION_IDS.length) % LINUX_STATION_IDS.length
    const targetId = LINUX_STATION_IDS[safeIdx]
    if (!targetId) return

    programmaticScrollUntilRef.current = Date.now() + 900
    setActiveStationIdx(safeIdx)

    const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 1024
    const scrollOffset = isCompactViewport ? -136 : -92
    smoothScrollTo(`#${targetId}`, scrollOffset)

    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${targetId}`)
    }
  }, [])

  // guardrail-ok(useEffect): sincroniza dock flotante y scroll-spy de estaciones Linux
  useEffect(() => {
    if (typeof window === 'undefined') return

    const updateDockAndActiveStation = () => {
      const heroEl = heroNavRef.current
      const zoneEl = linuxZoneRef.current

      if (heroEl && zoneEl) {
        const heroRect = heroEl.getBoundingClientRect()
        const zoneRect = zoneEl.getBoundingClientRect()
        const shouldShow = heroRect.bottom < 96 && zoneRect.bottom > 240
        setIsDockVisible((prev) => (prev === shouldShow ? prev : shouldShow))
      }

      if (Date.now() > programmaticScrollUntilRef.current) {
        const probeY = window.innerHeight * 0.36
        let detectedIdx = 0
        for (let i = 0; i < LINUX_STATION_IDS.length; i++) {
          const stationId = LINUX_STATION_IDS[i]
          if (!stationId) continue
          const secEl = document.getElementById(stationId)
          if (!secEl) continue
          if (secEl.getBoundingClientRect().top <= probeY) {
            detectedIdx = i
          }
        }
        setActiveStationIdx((prev) => (prev === detectedIdx ? prev : detectedIdx))
      }
    }

    updateDockAndActiveStation()
    window.addEventListener('scroll', updateDockAndActiveStation, { passive: true })
    window.addEventListener('resize', updateDockAndActiveStation, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateDockAndActiveStation)
      window.removeEventListener('resize', updateDockAndActiveStation)
    }
  }, [])

  // guardrail-ok(useEffect): atajos rápidos Alt+1..4 para estaciones Linux (WCAG 2.1.4)
  useEffect(() => {
    if (!isDockVisible || typeof window === 'undefined') return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.metaKey || e.ctrlKey) return
      if (e.key >= '1' && e.key <= '4') {
        jumpToStation(Number(e.key) - 1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDockVisible, jumpToStation])

  // Cálculo conservador y transparente de ahorro CAPEX/OPEX (SSOT)
  const newPcCostUSD = NEW_PC_BENCHMARK.usd
  const linuxPosUsd = UNIFIED_PRICING['linux-pos'].setup.numericUsdIntl
  const linuxMigrationUSD =
    pcCount === 1 ? linuxPosUsd : linuxPosUsd + (pcCount - 1) * LINUX_EXTRA_PC_PRICE.usdIntl
  const savedUSD = Math.max(0, pcCount * newPcCostUSD - linuxMigrationUSD)

  const newPcCostARS = NEW_PC_BENCHMARK.ars
  const linuxPosArs = UNIFIED_PRICING['linux-pos'].setup.numericARS
  const linuxMigrationARS =
    pcCount === 1 ? linuxPosArs : linuxPosArs + (pcCount - 1) * LINUX_EXTRA_PC_PRICE.ars
  const savedARS = Math.max(0, pcCount * newPcCostARS - linuxMigrationARS)

  const formatARS = (val: number) => '$' + val.toLocaleString('es-AR')
  const formatUSD = (val: number) => 'u$s ' + val.toLocaleString('en-US')

  const nextStationIdx = (activeStationIdx + 1) % linuxStations.length
  const nextStation = linuxStations[nextStationIdx] ?? linuxStations[0]!
  const isLastStation = activeStationIdx === linuxStations.length - 1

  const ActiveModuleIcon = activeModule.icon

  return (
    <div className="min-h-screen bg-transparent text-foreground relative">
      <SiteHeader />

      <main id="linux" className="relative z-10 pt-24 md:pt-32 pb-24 md:pb-0 overflow-x-clip">
        {/* Aura estática sutil detrás del hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-[340px] max-w-4xl opacity-[0.09] dark:opacity-[0.12]"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 25%, rgba(16, 185, 129, 0.55), transparent 72%)',
          }}
        />

        {/* ==============================================================
            1. HERO CONSOLA LINUX (COMPACTO, DIRECTO, TELEMETRÍA EN 1 VISTAZO)
           ============================================================== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3.5">
              <div className="inline-flex items-center gap-2.5 pl-3 pr-2 py-1 rounded-full border border-slate-200/85 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.03] backdrop-blur-md fx-inner-highlight font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                <Terminal className="w-3.5 h-3.5 shrink-0" />
                <DecodeText text="LINUX INFRASTRUCTURE · KERNEL 6.12 LTS" />
              </div>

              <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-[-0.03em] text-slate-950 dark:text-white leading-[1.08] text-balance">
                <MaskReveal>
                  {t('linux_page.hero_title_1')}{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">
                    {t('linux_page.hero_title_highlight')}
                  </span>
                </MaskReveal>
              </h1>
            </div>

            {/* Selector de moneda ARS / USD con Stretchy Pill */}
            <div className="shrink-0">
              <StretchyPillTabs
                ariaLabel={t('linux_page.currency_selector_aria')}
                activeId={currency}
                onSelect={(id) => setCurrency(id as 'ARS' | 'USD')}
                items={[
                  {
                    id: 'ARS',
                    label: t('linux_page.currency_ars_label'),
                    title: t('linux_page.currency_ars_title'),
                  },
                  {
                    id: 'USD',
                    label: t('linux_page.currency_usd_label'),
                    title: t('linux_page.currency_usd_title'),
                  },
                ]}
                containerClassName="inline-flex items-center gap-0.5 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.08] p-1 font-mono"
                buttonClassName="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                inactiveButtonClassName="text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                defaultPillBgClass="bg-slate-900 dark:bg-emerald-500"
                defaultActiveTextClass="text-white dark:text-slate-950"
                radiusPx={8}
              />
            </div>
          </div>

          {/* Banda de 4 KPIs instantáneos (reemplaza párrafos largos por lectura de sistema) */}
          <div className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { value: '4.5s', label: 'Arranque a caja', sub: 'systemd-boot' },
              { value: '480 MB', label: 'RAM en reposo', sub: 'Revive PCs 4–8GB' },
              { value: '0.4ms', label: 'Latencia LAN', sub: 'PostgreSQL local' },
              { value: '$0', label: 'Licencias anuales', sub: 'Sin vencimientos' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl px-4 py-3.5 bg-white/90 dark:bg-[#080c15]/90 border border-slate-200/85 dark:border-white/[0.08] fx-inner-highlight flex items-baseline justify-between gap-3"
              >
                <div>
                  <div className="text-xl sm:text-2xl font-mono font-semibold tracking-tight text-slate-950 dark:text-white tabular-nums">
                    {kpi.value}
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                    {kpi.label}
                  </div>
                </div>
                <span className="hidden sm:inline text-[10px] font-mono text-emerald-700 dark:text-emerald-400/90 shrink-0">
                  {kpi.sub}
                </span>
              </div>
            ))}
          </div>

          {/* Barra de estaciones sincronizada */}
          <div ref={heroNavRef} className="mt-5">
            <StretchyPillTabs
              ariaLabel={t('linux_page.dock_aria_label')}
              activeId={linuxStations[activeStationIdx]?.id ?? 'catalogo-linux'}
              onSelect={(id) => {
                const idx = linuxStations.findIndex((s) => s.id === id)
                if (idx >= 0) jumpToStation(idx)
              }}
              items={linuxStations.map((st) => ({
                id: st.id,
                label: st.heroLabel,
              }))}
              containerClassName="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.08] p-1 font-mono"
              buttonClassName="px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer"
              inactiveButtonClassName="text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
              defaultPillBgClass="bg-slate-900 dark:bg-white"
              defaultActiveTextClass="text-white dark:text-slate-950"
              radiusPx={8}
            />
          </div>
        </section>

        {/* ZONA INTERACTIVA LINUX */}
        <div ref={linuxZoneRef} className="relative">
          {/* ==============================================================
              2. WORKSTATION MODULAR DE 4 SERVICIOS (CERO MURO DE TEXTO)
             ============================================================== */}
          <section
            id="catalogo-linux"
            className="scroll-mt-36 lg:scroll-mt-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5"
          >
            {/* Selector visual de los 4 módulos en 1 sola fila limpia */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {linuxModules.map((mod) => {
                const Icon = mod.icon
                const active = mod.id === selectedModuleId
                return (
                  <SpotlightCard
                    key={mod.id}
                    className={`rounded-2xl transition-colors ${
                      active
                        ? 'bg-emerald-500/[0.07] dark:bg-emerald-500/[0.09] border border-emerald-600/50 dark:border-emerald-400/45'
                        : 'bg-white/90 dark:bg-[#080c15]/90 border border-slate-200/85 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedModuleId(mod.id)}
                      className="w-full h-full text-left p-4 sm:p-5 cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 rounded-2xl"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.12em] text-slate-500 dark:text-slate-400">
                          {mod.code}
                        </span>
                        <Icon
                          className={`w-4 h-4 ${
                            active
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                      </div>

                      <div>
                        <div
                          className={`text-2xl sm:text-3xl font-mono font-semibold tracking-tight tabular-nums ${
                            active
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-950 dark:text-white'
                          }`}
                        >
                          {mod.metricValue}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1 leading-tight">
                          {mod.shortName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {mod.metricLabel}
                        </div>
                      </div>
                    </button>
                  </SpotlightCard>
                )
              })}
            </div>

            {/* Visor Técnico Interactivo del Módulo Activo (con red láser fina y 1 sola ficha enfocada) */}
            <div className="relative rounded-3xl bg-white/95 dark:bg-[#080c15]/95 border border-slate-200/90 dark:border-white/[0.08] fx-inner-highlight shadow-[0_24px_60px_-28px_rgba(15,23,42,0.18)] dark:shadow-[0_28px_80px_-32px_rgba(0,0,0,0.8)] overflow-hidden">
              <LaserCircuitOverlay tone="emerald" />

              <KineticStage activeKey={activeModule.id}>
                <div data-kinetic-item className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
                  <LaserSeamLine
                    axis="y"
                    tone="emerald"
                    durationSec={9}
                    delaySec={-2}
                    className="hidden lg:block left-[58.3333%] inset-y-0 z-10"
                  />
                  {/* Izquierda (7 cols): Especificación directa + acciones */}
                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6 lg:border-r border-b lg:border-b-0 border-slate-200/80 dark:border-white/[0.07]">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-emerald-700 dark:text-emerald-300">
                          <ActiveModuleIcon className="w-3 h-3" />
                          {activeModule.code} · {activeModule.statusTag}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-xl sm:text-2xl font-display font-semibold tracking-tight text-slate-950 dark:text-white">
                          {activeModule.title}
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {activeModule.subtitle}
                        </p>
                      </div>

                      <ul className="space-y-2.5 pt-1">
                        {activeModule.specs.map((spec) => (
                          <li
                            key={spec}
                            className="flex items-center gap-2.5 text-xs sm:text-[13px] font-mono text-slate-700 dark:text-slate-200"
                          >
                            <span className="w-4 h-4 rounded-md bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            </span>
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.07] flex flex-wrap items-center gap-3">
                      <Magnetic>
                        <Link
                          href={`${activeModule.quoteHref}&currency=${currency}`}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 dark:bg-emerald-500 text-white dark:text-slate-950 font-mono text-xs font-semibold hover:bg-emerald-700 dark:hover:bg-emerald-400 transition-colors"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          <span>{t('linux_page.srv_cta_quote')}</span>
                        </Link>
                      </Magnetic>

                      <a
                        href={getWhatsAppUrl(
                          t('linux_page.srv_whatsapp_msg', {
                            title: activeModule.title,
                            defaultValue:
                              '¡Hola Exequiel! Estoy viendo el portal /linux y me interesa el servicio: {{title}}.',
                          })
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackEvent('contact_whatsapp_clicked', {
                            source: `linux_page_${activeModule.id}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.1] font-mono text-xs text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-white/25 hover:text-slate-950 dark:hover:text-white transition-colors"
                      >
                        <span>{t('linux_page.srv_cta_consult')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Derecha (5 cols): Panel de Telemetría del Subsistema en Vivo */}
                  <div className="lg:col-span-5 p-6 sm:p-8 bg-slate-50/70 dark:bg-[#050810]/80 flex flex-col justify-between gap-5 relative overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 fx-dot-grid opacity-25 dark:opacity-20"
                    />

                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          SUBSYSTEM TELEMETRY
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          ACTIVE
                        </span>
                      </div>

                      <div className="rounded-2xl bg-white dark:bg-[#0a0f1c] border border-slate-200/90 dark:border-white/[0.08] p-4 space-y-2.5 font-mono text-xs">
                        {activeModule.telemetryRows.map((row) => (
                          <div
                            key={row.k}
                            className="flex items-center justify-between gap-3 py-1.5 border-b last:border-b-0 border-slate-200/70 dark:border-white/[0.05]"
                          >
                            <span className="text-slate-500 dark:text-slate-400">{row.k}</span>
                            <span className="text-slate-900 dark:text-emerald-300 font-medium text-right">
                              {row.v}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mini barra de periféricos / arquitectura soportada */}
                    <div className="relative z-10 flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] px-2 py-1">
                        <Printer className="w-3 h-3 text-emerald-500" />
                        ESC/POS
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] px-2 py-1">
                        <Usb className="w-3 h-3 text-emerald-500" />
                        Live USB 3m
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] px-2 py-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-500" />
                        Root tuyo
                      </span>
                    </div>
                  </div>
                </div>
              </KineticStage>
            </div>
          </section>

          {/* ==============================================================
              3. SIMULADOR INTERACTIVO DE AHORRO EN FLOTA (LIMPIO Y TABULAR)
             ============================================================== */}
          <section
            id="simulador-ahorro"
            className="scroll-mt-36 lg:scroll-mt-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
          >
            <div className="rounded-3xl border border-slate-200/90 dark:border-white/[0.08] bg-white/95 dark:bg-[#080c15]/95 fx-inner-highlight p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.16)] dark:shadow-[0_24px_70px_-28px_rgba(0,0,0,0.8)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-1.5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                      {t('linux_page.sim_badge')}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-slate-950 dark:text-white">
                      {t('linux_page.sim_title')}
                    </h2>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between font-mono text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {t('linux_page.sim_slider_label')}
                      </span>
                      <span className="text-xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {pcCount}{' '}
                        {pcCount === 1
                          ? t('linux_page.sim_unit_singular')
                          : t('linux_page.sim_unit_plural')}
                      </span>
                    </div>

                    <input
                      type="range"
                      min={1}
                      max={20}
                      value={pcCount}
                      onChange={(e) => setPcCount(Number(e.target.value))}
                      aria-label={t('linux_page.sim_slider_aria')}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 rounded-full bg-slate-200 dark:bg-white/10"
                    />

                    <div className="flex flex-wrap items-center gap-1.5">
                      {PC_QUICK_STOPS.map((stop) => (
                        <button
                          key={stop}
                          type="button"
                          onClick={() => setPcCount(stop)}
                          className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                            pcCount === stop
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                              : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-white/[0.08] hover:text-slate-950 dark:hover:text-white'
                          }`}
                        >
                          {stop} {stop === 1 ? 'PC' : 'PCs'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 relative rounded-2xl bg-slate-100/85 dark:bg-slate-950/95 border border-slate-200/85 dark:border-white/[0.08] p-5 sm:p-6 font-mono overflow-hidden">
                  <BorderBeam color="#10b981" />

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-200/80 dark:border-white/[0.06]">
                      <span className="text-slate-500 dark:text-slate-400">
                        {t('linux_page.sim_row_replace')}
                      </span>
                      <span className="text-rose-600 dark:text-rose-400 line-through font-semibold tabular-nums">
                        <KineticNumber
                          formatted={
                            currency === 'ARS'
                              ? formatARS(pcCount * newPcCostARS)
                              : formatUSD(pcCount * newPcCostUSD)
                          }
                        />
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-200/80 dark:border-white/[0.06]">
                      <span className="text-slate-600 dark:text-slate-300">
                        {t('linux_page.sim_row_migration')}
                      </span>
                      <span className="text-slate-950 dark:text-white font-semibold tabular-nums">
                        <KineticNumber
                          formatted={
                            currency === 'ARS'
                              ? formatARS(linuxMigrationARS)
                              : formatUSD(linuxMigrationUSD)
                          }
                        />
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400 block mb-1">
                        {t('linux_page.sim_saved_label')}
                      </span>
                      <div className="text-2xl sm:text-3xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        <KineticNumber
                          formatted={currency === 'ARS' ? formatARS(savedARS) : formatUSD(savedUSD)}
                        />
                      </div>
                    </div>

                    <Magnetic className="w-full">
                      <Link
                        href={`/cotizador?plan=linux&type=linux-pos&currency=${currency}`}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-950 dark:bg-emerald-500 hover:bg-emerald-700 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>
                          {pcCount === 1
                            ? t('linux_page.sim_cta_single', {
                                count: pcCount,
                                defaultValue: 'Armar Presupuesto para {{count}} Equipo',
                              })
                            : t('linux_page.sim_cta_plural', {
                                count: pcCount,
                                defaultValue: 'Armar Presupuesto para {{count}} Equipos',
                              })}
                        </span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </Magnetic>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              4. CONSOLA KERNEL & BENCHMARK EN VIVO (STRETCHY PILL + KINETIC STAGE)
             ============================================================== */}
          <section
            id="consola-tecnica"
            className="scroll-mt-36 lg:scroll-mt-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
          >
            <div className="rounded-3xl border border-slate-200/90 dark:border-white/[0.08] bg-[#060a12] text-slate-100 fx-inner-highlight shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] overflow-hidden font-mono">
              <div className="px-5 py-3.5 bg-[#0a0f1c] border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/75 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/75 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/75 inline-block" />
                  </span>
                  <span className="text-emerald-400 font-semibold text-[11px]">
                    root@exe-pos-node:~ · Linux 6.12-LTS
                  </span>
                </div>

                <StretchyPillTabs
                  ariaLabel="Comparar Linux LTS vs OS comercial"
                  activeId={osMode}
                  onSelect={(id) => setOsMode(id as 'linux' | 'comercial')}
                  items={[
                    {
                      id: 'linux',
                      label: t('linux_page.tty_mode_linux'),
                      pillBgClass: 'bg-emerald-500',
                      activeTextClass: 'text-slate-950',
                    },
                    {
                      id: 'comercial',
                      label: t('linux_page.tty_mode_commercial'),
                      pillBgClass: 'bg-rose-600',
                      activeTextClass: 'text-white',
                    },
                  ]}
                  containerClassName="inline-flex items-center gap-0.5 rounded-lg bg-black/50 p-0.5 border border-white/10"
                  buttonClassName="px-3 py-1 rounded-md text-[11px] font-semibold cursor-pointer"
                  inactiveButtonClassName="text-slate-400 hover:text-white"
                  radiusPx={6}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
                {/* Barras htop */}
                <div className="lg:col-span-6 p-6 space-y-5 text-xs bg-[#04070e]">
                  {[
                    {
                      label: t('linux_page.tty_metric_ram_label'),
                      val:
                        osMode === 'linux'
                          ? t('linux_page.tty_metric_ram_linux')
                          : t('linux_page.tty_metric_ram_commercial'),
                      width: osMode === 'linux' ? '7%' : '54%',
                      barClass: osMode === 'linux' ? 'bg-emerald-400' : 'bg-rose-500',
                      valClass: osMode === 'linux' ? 'text-emerald-400' : 'text-rose-400',
                    },
                    {
                      label: t('linux_page.tty_metric_boot_label'),
                      val:
                        osMode === 'linux'
                          ? t('linux_page.tty_metric_boot_linux')
                          : t('linux_page.tty_metric_boot_commercial'),
                      width: osMode === 'linux' ? '9%' : '82%',
                      barClass: osMode === 'linux' ? 'bg-cyan-400' : 'bg-amber-500',
                      valClass: osMode === 'linux' ? 'text-cyan-400' : 'text-amber-400',
                    },
                    {
                      label: t('linux_page.tty_metric_irq_label'),
                      val:
                        osMode === 'linux'
                          ? t('linux_page.tty_metric_irq_linux')
                          : t('linux_page.tty_metric_irq_commercial'),
                      width: osMode === 'linux' ? '2%' : '88%',
                      barClass: osMode === 'linux' ? 'bg-emerald-400' : 'bg-rose-500',
                      valClass: osMode === 'linux' ? 'text-emerald-400' : 'text-rose-400',
                    },
                  ].map((m) => (
                    <div key={m.label} className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">{m.label}</span>
                        <span className={`font-semibold tabular-nums ${m.valClass}`}>{m.val}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${m.barClass}`}
                          style={{ width: m.width }}
                        />
                      </div>
                    </div>
                  ))}

                  <div className="pt-3 border-t border-white/[0.07]">
                    {osMode === 'linux' ? (
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold text-[11px]">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{t('linux_page.tty_status_linux')}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-rose-400 font-semibold text-[11px]">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>{t('linux_page.tty_status_commercial')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inspector TTY con Stretchy Pill + KineticStage */}
                <div className="lg:col-span-6 p-6 bg-[#070b14] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400 uppercase tracking-wider">
                      {t('linux_page.tty_config_header')}
                    </span>
                    <StretchyPillTabs
                      ariaLabel="Archivos de configuración Linux"
                      activeId={snippetKey}
                      onSelect={(id) => setSnippetKey(id as SnippetKey)}
                      items={(Object.keys(kernelSnippets) as SnippetKey[]).map((k) => ({
                        id: k,
                        label: kernelSnippets[k].label,
                      }))}
                      containerClassName="inline-flex items-center gap-0.5 rounded-lg bg-black/50 p-0.5 border border-white/10"
                      buttonClassName="px-2.5 py-1 rounded-md text-[10px] font-semibold cursor-pointer"
                      inactiveButtonClassName="text-slate-400 hover:text-white"
                      defaultPillBgClass="bg-emerald-500/20"
                      defaultActiveTextClass="text-emerald-300"
                      radiusPx={6}
                    />
                  </div>

                  <KineticStage activeKey={snippetKey}>
                    <div data-kinetic-item className="space-y-2">
                      <div className="text-[11px] text-slate-400">
                        $ cat {kernelSnippets[snippetKey].path}
                      </div>
                      <pre className="p-4 rounded-xl bg-black/75 border border-white/[0.08] text-[11px] text-emerald-300/95 overflow-x-auto leading-relaxed">
                        {kernelSnippets[snippetKey].lines.join('\n')}
                      </pre>
                    </div>
                  </KineticStage>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              5. PLANES CLAROS DE DESPLIEGUE (SPOTLIGHTCARD + PALETA SOBRIA)
             ============================================================== */}
          <section
            id="planes-linux"
            className="scroll-mt-36 lg:scroll-mt-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
          >
            <div className="mb-8 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                {t('linux_page.plans_eyebrow')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-slate-950 dark:text-white tracking-tight">
                {t('linux_page.plans_heading')}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Plan 1 */}
              <SpotlightCard className="rounded-2xl p-6 bg-white/95 dark:bg-[#080c15]/95 border border-slate-200/85 dark:border-white/[0.08] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    <span>{t('linux_page.plan_1_badge_left')}</span>
                    <span>{t('linux_page.plan_1_badge_right')}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    {t('linux_page.plan_1_title')}
                  </h3>
                  <div className="text-2xl sm:text-3xl font-mono font-semibold text-slate-950 dark:text-white my-4 tabular-nums">
                    <KineticNumber
                      formatted={
                        currency === 'ARS'
                          ? UNIFIED_PRICING['linux-pos'].setup.ARS_PYME
                          : UNIFIED_PRICING['linux-pos'].setup.USD_INTL
                      }
                    />
                  </div>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 mb-6 font-mono">
                    {[
                      t('linux_page.plan_1_feat_1'),
                      t('linux_page.plan_1_feat_2'),
                      t('linux_page.plan_1_feat_3'),
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={`/cotizador?plan=linux&type=linux-pos&currency=${currency}`}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-white/15 hover:border-emerald-500 text-slate-900 dark:text-white font-mono text-xs font-semibold text-center transition-colors"
                >
                  {t('linux_page.plan_1_cta')}
                </Link>
              </SpotlightCard>

              {/* Plan 2 (Destacado sobrio con acento único emerald) */}
              <SpotlightCard className="rounded-2xl p-6 bg-emerald-500/[0.05] dark:bg-[#09121d] border border-emerald-600/45 dark:border-emerald-400/40 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-3">
                    <span className="inline-flex items-center gap-1">
                      <WifiOff className="w-3 h-3" />
                      {t('linux_page.plan_2_badge_left')}
                    </span>
                    <span>{t('linux_page.plan_2_badge_right')}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    {t('linux_page.plan_2_title')}
                  </h3>
                  <div className="text-2xl sm:text-3xl font-mono font-semibold text-emerald-700 dark:text-emerald-300 my-4 tabular-nums">
                    <KineticNumber
                      formatted={
                        currency === 'ARS'
                          ? UNIFIED_PRICING['linux-lan-server'].setup.ARS_PYME
                          : UNIFIED_PRICING['linux-lan-server'].setup.USD_INTL
                      }
                    />
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 mb-6 font-mono">
                    {[
                      t('linux_page.plan_2_feat_1'),
                      t('linux_page.plan_2_feat_2'),
                      t('linux_page.plan_2_feat_3'),
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={`/cotizador?plan=linux&type=edge-server&currency=${currency}`}
                  className="w-full py-2.5 rounded-xl bg-slate-950 dark:bg-emerald-500 hover:bg-emerald-700 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs font-semibold text-center transition-colors"
                >
                  {t('linux_page.plan_2_cta')}
                </Link>
              </SpotlightCard>

              {/* Plan 3 */}
              <SpotlightCard className="rounded-2xl p-6 bg-white/95 dark:bg-[#080c15]/95 border border-slate-200/85 dark:border-white/[0.08] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    <span className="inline-flex items-center gap-1">
                      <Activity className="w-3 h-3 text-emerald-500" />
                      {t('linux_page.plan_3_badge_left')}
                    </span>
                    <span>{t('linux_page.plan_3_badge_right')}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    {t('linux_page.plan_3_title')}
                  </h3>
                  <div className="text-2xl sm:text-3xl font-mono font-semibold text-slate-950 dark:text-white my-4 tabular-nums">
                    <KineticNumber
                      formatted={
                        currency === 'ARS'
                          ? MAINTENANCE_PLANS['mantenimiento-basico'].ARS_PYME.replace(/\/mes$/, '')
                          : MAINTENANCE_PLANS['mantenimiento-basico'].USD_INTL.replace(/\/mes$/, '')
                      }
                    />
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      {' '}
                      {t('linux_page.plan_3_period')}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 mb-6 font-mono">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{t('linux_page.plan_3_feat_1')}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{t('linux_page.plan_3_feat_2')}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{t('linux_page.plan_3_feat_3')}</span>
                    </li>
                  </ul>
                </div>
                <Link
                  href="/tienda#linux"
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-white/15 hover:border-emerald-500 text-slate-900 dark:text-white font-mono text-xs font-semibold text-center transition-colors"
                >
                  {t('linux_page.plan_3_cta')}
                </Link>
              </SpotlightCard>
            </div>
          </section>
        </div>

        {/* DOCK FLOTANTE SOBRIO (solo visible dentro de la zona Linux) */}
        <AnimatePresence>
          {isDockVisible && (
            <motion.nav
              aria-label={t('linux_page.dock_aria_label')}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="fixed top-[68px] sm:top-[76px] lg:top-auto lg:bottom-6 inset-x-0 flex justify-center px-2.5 z-40 pointer-events-none select-none"
            >
              <div className="pointer-events-auto relative overflow-hidden rounded-2xl bg-white/95 dark:bg-[#080c15]/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.12] fx-inner-highlight shadow-[0_20px_50px_-14px_rgba(0,0,0,0.65)] p-1.5 flex items-center gap-1.5 font-mono">
                <div className="flex items-center gap-0.5 bg-slate-100/90 dark:bg-white/[0.04] rounded-xl p-0.5">
                  {linuxStations.map((st, idx) => {
                    const isActive = activeStationIdx === idx
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => jumpToStation(idx)}
                        className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                          isActive
                            ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <span className="text-[9px] opacity-75">{st.num}</span>
                        <span className="hidden sm:inline">{st.dockLabel}</span>
                        <span className="sm:hidden">{st.mobileLabel}</span>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => jumpToStation(nextStationIdx)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white/[0.08] hover:bg-slate-800 dark:hover:bg-white/[0.14] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span className="hidden md:inline">
                    {isLastStation ? t('linux_page.dock_reset_label') : `Sig · ${nextStation.num}`}
                  </span>
                  {isLastStation ? (
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        <ContactSection />
        <Footer />
      </main>
    </div>
  )
}
