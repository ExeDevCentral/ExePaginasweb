/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * OwnershipVsSubscription:
 * Estación ejecutiva de Honestidad Brutal (Alquilar vs. Ser Dueño):
 * - Estética serena de instrumento financiero (hairlines 1px, acento único emerald, tipografía tabular).
 * - Izquierda: Etapa del negocio, simulador BigInt interactivo y veredicto directo sin rodeos.
 * - Derecha: Curva SVG reactiva de drenaje acumulado a 36 meses + simulador de corte (HTTP 402 vs 200 OK).
 * - Base: Matriz interactiva de 4 ejes con Stretchy Pill + CLI Rayos X opcional + franja de propiedad real.
 */
'use client'

import React from 'react'
import { useTranslation } from 'react-i18next'
import { ti } from '@/core/i18n/typedT'
import { KineticNumber, KineticStage, MaskReveal, StretchyPillTabs } from '@/shared/kineticMotion'
import {
  BorderBeam,
  DecodeText,
  LaserCircuitOverlay,
  LaserSeamLine,
  Magnetic,
  SpotlightCard,
} from '@/components/fx'
import {
  ShoppingBag,
  CalendarCheck,
  Lightbulb,
  ShieldCheck,
  Lock,
  Unlock,
  Terminal,
  ArrowRight,
  Check,
  X,
} from 'lucide-react'
import { getWhatsAppUrl } from '@/core/utils/whatsappUtils'
import { trackEvent } from '@/core/analytics/trackEvent'

const AUDIT_TITLE =
  'Arquitectura Inteligente para Tu Negocio: ¿Cómo Arrancar Liviano y Escalar Sin Reescribir?'

type DecisionPhase = 'experimental' | 'escala'
type BusinessScenarioId = 'experimental' | 'ecommerce' | 'servicios'
type AxisId = 'codigo' | 'datos' | 'comisiones' | 'continuidad'

interface BusinessScenario {
  id: BusinessScenarioId
  phase: DecisionPhase
  badge: string
  shortLabel: string
  subtitle: string
  defaultMonthlyArs: number
  defaultFeePct: bigint
  aiVerdictTag: string
  aiHeadline: string
  aiExplanation: string
}

const SCENARIOS: readonly [BusinessScenario, ...BusinessScenario[]] = [
  {
    id: 'experimental',
    phase: 'experimental',
    badge: 'ETAPA 01 · VALIDACIÓN Y MVP',
    shortLabel: 'Recién Empiezo',
    subtitle: 'Validar ventas sin costo fijo',
    defaultMonthlyArs: 1_000_000,
    defaultFeePct: 3n,
    aiVerdictTag: 'CRITERIO FINANCIERO · INICIO LIVIANO ($0/MES)',
    aiHeadline: 'Lanzá un MVP profesional con infraestructura en costo fijo $0/mes',
    aiExplanation:
      'No tenés que elegir entre una plantilla lenta o pagar servidores caros en dólares antes de vender. Arrancás en nube gratuita real cobrando por transferencia, WhatsApp o Mercado Pago, y cuando crecen tus ventas escalás sobre el mismo sistema.',
  },
  {
    id: 'ecommerce',
    phase: 'escala',
    badge: 'ETAPA 02 · VENTAS EN CRECIMIENTO',
    shortLabel: 'Vendo Productos',
    subtitle: 'Cobrar online sin peajes',
    defaultMonthlyArs: 5_000_000,
    defaultFeePct: 5n,
    aiVerdictTag: 'DIAGNÓSTICO · PROTEGÉ TU MARGEN',
    aiHeadline:
      'Alquiler + comisión por cada venta te quita capital que debería quedar en tu negocio',
    aiExplanation:
      'Cuando tu tienda ya factura todos los meses, pagar un porcentaje fijo sobre cada ticket frena tu crecimiento. Con plataforma propia invertís una sola vez, cobrás directo y el 100% del margen queda en tu cuenta.',
  },
  {
    id: 'servicios',
    phase: 'escala',
    badge: 'ETAPA 03 · ESCALA Y AUTONOMÍA',
    shortLabel: 'Servicios / PyME',
    subtitle: 'Turnos, panel propio y escala',
    defaultMonthlyArs: 8_000_000,
    defaultFeePct: 5n,
    aiVerdictTag: 'DIAGNÓSTICO · ACTIVO DIGITAL ESCALABLE',
    aiHeadline:
      'Tu operación merece un sistema propio que crezca con vos sin límites ni migraciones',
    aiExplanation:
      'Las plataformas cerradas te limitan en velocidad, diseño y acceso a tus clientes. Con arquitectura propia (nube Edge o Linux) operás con autonomía real hoy y sumás sucursales, QR o integraciones mañana sin empezar de cero.',
  },
] as const

interface QuestionPillar {
  id: AxisId
  number: string
  tabLabel: string
  question: string
  axisTitle: string
  rentPain: string
  ownGain: string
  rentControlPct: number
  terminalCmd: string
  terminalRentOut: string
  terminalOwnOut: string
}

const QUESTION_PILLARS: readonly [QuestionPillar, ...QuestionPillar[]] = [
  {
    id: 'codigo',
    number: '01',
    tabLabel: 'Código',
    question: '¿El sistema queda realmente a mi nombre?',
    axisTitle: 'Propiedad e Independencia Tecnológica',
    rentPain:
      'En plataformas cerradas pagás todos los meses sin construir patrimonio: si decidís cambiar o crecer fuera de sus límites, tenés que empezar de cero.',
    ownGain:
      'Recibís tu repositorio Git limpio y portable (corre en nube Edge gratuita o en tu propio servidor Linux). Lo pagás una vez y te acompaña en cada etapa.',
    rentControlPct: 0,
    terminalCmd: '$ git clone https://github.com/tu-empresa/sistema-web.git',
    terminalRentOut: '✗ 402 Payment Required · Código cerrado cautivo en servidor ajeno',
    terminalOwnOut: '✓ Repositorio a tu nombre — portable a nube Edge o servidor Linux propio',
  },
  {
    id: 'comisiones',
    number: '02',
    tabLabel: 'Comisiones',
    question: '¿Cuánto me queda limpio de cada venta?',
    axisTitle: 'Cobros Directos Sin Intermediarios',
    rentPain:
      'Sumás abono mensual fijo más un 3% a 10% de comisión de plataforma sobre cada operación. A medida que vendés más, el costo se multiplica.',
    ownGain:
      '0% de comisión nuestra por venta. Cobrás por Mercado Pago, transferencia o WhatsApp y el dinero entra directo a tu cuenta.',
    rentControlPct: 10,
    terminalCmd: '$ audit-checkout --commission-fee',
    terminalRentOut: '✗ Descuento automático del 3% al 10% sobre cada ticket de venta',
    terminalOwnOut: '✓ 0.0% comisión ExePaginasWeb · 100% del margen directo a tu cuenta',
  },
  {
    id: 'datos',
    number: '03',
    tabLabel: 'Base de Datos',
    question: '¿Tengo control real de mis clientes e historial?',
    axisTitle: 'Base de Datos Propia y Autogestión',
    rentPain:
      'Tus clientes, pedidos y métricas quedan encerrados en la plataforma. Exportar o migrar suele implicar perder historial y trazabilidad.',
    ownGain:
      'Base PostgreSQL propia (arranca en plan gratuito real y escala con vos) más panel autogestionable para editar precios, stock y contenidos sin depender de nadie.',
    rentControlPct: 15,
    terminalCmd: '$ pg_dump --schema=public --verify-ownership',
    terminalRentOut: '✗ Acceso denegado: Base de datos compartida bajo llave del proveedor',
    terminalOwnOut: '✓ PostgreSQL propia (Supabase) con acceso total, roles y backups tuyos',
  },
  {
    id: 'continuidad',
    number: '04',
    tabLabel: 'Continuidad',
    question: '¿Puedo escalar sin que me frenen ni reescribir nada?',
    axisTitle: 'Crecimiento Progresivo Sin Cortes',
    rentPain:
      'Si vence una tarjeta, sube el abono en dólares o necesitás una función fuera de plantilla, tu operación se frena o queda suspendida.',
    ownGain:
      'Arrancás en costo fijo $0/mes en nube y, cuando llega el crecimiento, sumás capacidad, QR, sucursales o integraciones sobre la misma base.',
    rentControlPct: 20,
    terminalCmd: '$ curl -I https://tu-negocio.com/status',
    terminalRentOut: '✗ HTTP 402 Payment Required — Tienda suspendida automáticamente',
    terminalOwnOut: '✓ HTTP 200 OK — Operación continua 24/7 sin bloqueos ni migraciones',
  },
] as const

const QUICK_REVENUE_STOPS = [
  { label: '$1M', value: 1_000_000 },
  { label: '$5M', value: 5_000_000 },
  { label: '$15M', value: 15_000_000 },
  { label: '$30M', value: 30_000_000 },
] as const

const FEE_OPTIONS: readonly { label: string; pct: bigint }[] = [
  { label: '3%', pct: 3n },
  { label: '5%', pct: 5n },
  { label: '10%', pct: 10n },
] as const

/**
 * Cálculo financiero exacto con BigInt (Principio 3 de Ingeniería Real).
 */
function calculateAuditNumbers(monthlySalesArs: number, feePct: bigint, locale = 'es-AR') {
  const monthlySales = BigInt(Math.round(monthlySalesArs))
  const fixedMonthlyRent = 60_000n // Canon base promedio SaaS + apps obligatorias
  const monthlyCommission = (monthlySales * feePct) / 100n
  const monthlyDrain = monthlyCommission + fixedMonthlyRent
  const drainYear1 = monthlyDrain * 12n
  const drainYear2 = monthlyDrain * 24n
  const drainYear3 = monthlyDrain * 36n

  // Relación normalizada para pendiente visual de la curva SVG (escala logarítmica suave entre mínimo y $30M@10%)
  const drain3yNumber = Number(drainYear3)
  const minDrain = 90_000 * 36
  const maxDrain = 3_060_000 * 36
  const normalizedIntensity = Math.min(
    1,
    Math.max(
      0.24,
      Math.sqrt(Math.max(0, drain3yNumber - minDrain) / (maxDrain - minDrain)) * 0.76 + 0.24
    )
  )

  const fmt = new Intl.NumberFormat(locale)
  return {
    monthlyDrainFormatted: `$${fmt.format(monthlyDrain)}`,
    drainYear1Formatted: `$${fmt.format(drainYear1)}`,
    drainYear2Formatted: `$${fmt.format(drainYear2)}`,
    drainYear3Formatted: `$${fmt.format(drainYear3)}`,
    monthlySalesFormatted: `$${fmt.format(monthlySales)}`,
    normalizedIntensity,
  }
}

export const OwnershipVsSubscription: React.FC = () => {
  const { t, i18n } = useTranslation()
  const [scenarioId, setScenarioId] = React.useState<BusinessScenarioId>('ecommerce')
  const [monthlySalesArs, setMonthlySalesArs] = React.useState<number>(5_000_000)
  const [feePct, setFeePct] = React.useState<bigint>(5n)
  const [stressCutActive, setStressCutActive] = React.useState<boolean>(false)
  const [selectedAxis, setSelectedAxis] = React.useState<AxisId>('codigo')
  const [showTechXray, setShowTechXray] = React.useState<boolean>(false)
  const [ctaGlow, setCtaGlow] = React.useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  })

  const currentScenario: BusinessScenario = React.useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId]
  )

  const activePillar: QuestionPillar = React.useMemo(
    () => QUESTION_PILLARS.find((p) => p.id === selectedAxis) ?? QUESTION_PILLARS[0],
    [selectedAxis]
  )

  const isExperimental = currentScenario.phase === 'experimental'
  const numberLocale = i18n.language?.startsWith('en') ? 'en-US' : 'es-AR'
  const stats = calculateAuditNumbers(monthlySalesArs, feePct, numberLocale)

  const handleSelectScenario = (preset: BusinessScenario) => {
    setScenarioId(preset.id)
    setMonthlySalesArs(preset.defaultMonthlyArs)
    setFeePct(preset.defaultFeePct)
    setStressCutActive(false)
    trackEvent('hero_cta_demo_clicked', {
      source: `ownership_ai_scenario_${preset.id}`,
    })
  }

  const whatsappAuditUrl = getWhatsAppUrl(
    `¡Hola Exequiel! Hice la Mini-Auditoría IA en tu web (${currentScenario.shortLabel}, ventas ~${stats.monthlySalesFormatted}/mes) y quiero cotizar mi propio sistema sin comisiones.`
  )

  // Coordenadas geométricas del gráfico SVG de 36 meses (viewBox 0 0 420 156)
  const chartBaseY = 128
  const chartSpanY = Math.round(92 * stats.normalizedIntensity)
  const yM0 = chartBaseY
  const yM12 = Math.round(chartBaseY - chartSpanY * 0.33)
  const yM24 = Math.round(chartBaseY - chartSpanY * 0.66)
  const yM36 = Math.round(chartBaseY - chartSpanY)
  const yM18 = Math.round((yM12 + yM24) / 2)

  const rentPathFull = `M 24 ${yM0} L 146 ${yM12} L 268 ${yM24} L 392 ${yM36}`
  const rentAreaFull = `${rentPathFull} L 392 ${chartBaseY} L 24 ${chartBaseY} Z`
  const rentPathBeforeCut = `M 24 ${yM0} L 146 ${yM12} L 207 ${yM18}`
  const rentPathAfterCut = `M 207 ${yM18} L 268 ${yM24} L 392 ${yM36}`

  return (
    <section
      id="arquitectura"
      aria-labelledby="honest-audit-heading"
      className="relative py-20 lg:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden select-none"
    >
      {/* Aura ambiental con respiración ultra-lenta 14s (solo transform/opacity, sin blur animado) */}
      <div
        aria-hidden="true"
        className="fx-ambient-breathe pointer-events-none absolute inset-x-0 top-12 mx-auto h-[380px] max-w-4xl opacity-[0.09] dark:opacity-[0.12]"
        style={{
          background:
            'radial-gradient(ellipse 68% 55% at 50% 35%, rgba(16, 185, 129, 0.55), transparent 72%)',
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10 space-y-10">
        {/* ============================================================
            1. CABECERA EDITORIAL SERENA Y DIRECTA
           ============================================================ */}
        <header className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-mono tracking-[0.14em] uppercase text-emerald-700 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <DecodeText
              text={`${t('ownership.badge_months')} · ${t('ownership.brutal_honesty', 'HONESTIDAD BRUTAL')}`}
            />
          </div>

          <h2
            id="honest-audit-heading"
            className="text-3xl sm:text-4xl lg:text-[2.65rem] font-display font-semibold tracking-[-0.03em] text-slate-950 dark:text-white leading-[1.1] text-balance"
          >
            <MaskReveal triggerOnScroll>{t('ownership.title', AUDIT_TITLE)}</MaskReveal>
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-[62ch]">
            {t('ownership.subtitle')}
          </p>
        </header>

        {/* ============================================================
            2. ESTACIÓN FINANCIERA UNIFICADA (SUPERFICIE HAIRLINE 1PX)
           ============================================================ */}
        <div
          data-audit-workstation="true"
          data-hologram-scanner="true"
          className="relative rounded-3xl bg-white/95 dark:bg-[#080c15]/95 border border-slate-200/90 dark:border-white/[0.08] fx-inner-highlight shadow-[0_24px_60px_-28px_rgba(15,23,42,0.18)] dark:shadow-[0_28px_80px_-32px_rgba(0,0,0,0.75)] overflow-hidden"
        >
          {/* Red perimetral de doble haz láser ultra-fino en contra-rotación (strictly 1px outer border) */}
          <LaserCircuitOverlay tone={stressCutActive ? 'rose' : 'emerald'} />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
            {/* Haz láser vertical anclado EXACTAMENTE a la costura central 50% (termina limpio antes de la matriz) */}
            <LaserSeamLine
              axis="y"
              tone={stressCutActive ? 'rose' : 'emerald'}
              durationSec={8.5}
              delaySec={-1.8}
              className="hidden lg:block left-1/2 -translate-x-1/2 inset-y-0 z-10"
            />
            {/* COLUMNA IZQUIERDA (6 cols): PERFIL, SIMULADOR BIGINT Y VEREDICTO */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-9 space-y-7 lg:border-r border-b lg:border-b-0 border-slate-200/80 dark:border-white/[0.07]">
              {/* Selector de etapa del negocio */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('ownership.step1_label')}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {ti(
                      t,
                      `ownership.scenarios.${currentScenario.id}.badge`,
                      currentScenario.badge
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SCENARIOS.map((item) => {
                    const active = item.id === scenarioId
                    const Icon =
                      item.id === 'experimental'
                        ? Lightbulb
                        : item.id === 'ecommerce'
                          ? ShoppingBag
                          : CalendarCheck

                    return (
                      <SpotlightCard
                        key={item.id}
                        className={`rounded-2xl transition-colors ${
                          active
                            ? item.phase === 'experimental'
                              ? 'bg-amber-500/[0.07] dark:bg-amber-400/[0.07] border border-amber-500/45 dark:border-amber-400/40'
                              : 'bg-emerald-500/[0.07] dark:bg-emerald-400/[0.08] border border-emerald-600/45 dark:border-emerald-400/40'
                            : 'bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/85 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/15'
                        }`}
                      >
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectScenario(item)}
                          className="w-full h-full text-left p-3.5 cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 rounded-2xl"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Icon
                              className={`w-4 h-4 transition-colors ${
                                active
                                  ? item.phase === 'experimental'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            />
                            <span
                              className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                                active
                                  ? item.phase === 'experimental'
                                    ? 'bg-amber-500 opacity-100'
                                    : 'bg-emerald-500 opacity-100'
                                  : 'bg-slate-300 dark:bg-white/20 opacity-40'
                              }`}
                            />
                          </div>
                          <div>
                            <div
                              className={`text-xs sm:text-[13px] font-semibold leading-tight ${
                                active
                                  ? 'text-slate-950 dark:text-white'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {ti(t, `ownership.scenarios.${item.id}.shortLabel`, item.shortLabel)}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                              {ti(t, `ownership.scenarios.${item.id}.subtitle`, item.subtitle)}
                            </div>
                          </div>
                        </button>
                      </SpotlightCard>
                    )
                  })}
                </div>
              </div>

              {/* Simulador de Retención de Capital BigInt */}
              <div
                data-energy-reactor="true"
                data-label="CAPITAL PROTEGIDO"
                data-capital-simulator="true"
                className="rounded-2xl bg-slate-50/90 dark:bg-white/[0.025] border border-slate-200/85 dark:border-white/[0.07] p-5 space-y-4"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t('ownership.step2_label')}
                  </span>
                  <span className="text-2xl sm:text-[1.75rem] font-semibold font-mono tracking-tight text-slate-950 dark:text-white tabular-nums">
                    <KineticNumber formatted={stats.monthlySalesFormatted} />
                  </span>
                </div>

                <input
                  type="range"
                  min={500_000}
                  max={30_000_000}
                  step={500_000}
                  value={monthlySalesArs}
                  aria-label="Simular facturación mensual"
                  onChange={(e) => setMonthlySalesArs(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {QUICK_REVENUE_STOPS.map((stop) => {
                      const active = monthlySalesArs === stop.value
                      return (
                        <button
                          key={stop.value}
                          type="button"
                          onClick={() => setMonthlySalesArs(stop.value)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                              : 'bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border border-slate-200/90 dark:border-white/[0.08] hover:text-slate-950 dark:hover:text-white'
                          }`}
                        >
                          {stop.label}
                        </button>
                      )
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {t('ownership.commission_label', 'Comisión')}
                    </span>
                    <StretchyPillTabs
                      ariaLabel="Porcentaje de comisión SaaS"
                      activeId={FEE_OPTIONS.find((o) => o.pct === feePct)?.label ?? '5%'}
                      onSelect={(lbl) => {
                        const found = FEE_OPTIONS.find((o) => o.label === lbl)
                        if (found) setFeePct(found.pct)
                      }}
                      items={FEE_OPTIONS.map((opt) => ({ id: opt.label, label: opt.label }))}
                      containerClassName="inline-flex items-center gap-0.5 rounded-lg bg-slate-200/75 dark:bg-white/[0.06] p-0.5 border border-slate-200 dark:border-white/[0.08]"
                      buttonClassName="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold cursor-pointer"
                      inactiveButtonClassName="text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                      defaultPillBgClass="bg-slate-900 dark:bg-emerald-500"
                      defaultActiveTextClass="text-white dark:text-slate-950"
                      radiusPx={6}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t('ownership.capital_protected')}
                  </span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {t('ownership.annual_savings')}: +
                    <KineticNumber formatted={stats.drainYear1Formatted} />
                  </span>
                </div>
              </div>

              {/* Veredicto Editorial Honesto (sin caja chillona: hairline lateral + tipografía clara) */}
              <KineticStage activeKey={currentScenario.id}>
                <div
                  data-kinetic-item
                  className={`pl-4 border-l-2 space-y-1.5 ${
                    isExperimental
                      ? 'border-amber-500/80 dark:border-amber-400/70'
                      : 'border-emerald-600/80 dark:border-emerald-400/75'
                  }`}
                >
                  <div
                    className={`text-[10px] font-mono font-semibold uppercase tracking-[0.12em] ${
                      isExperimental
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {ti(
                      t,
                      `ownership.scenarios.${currentScenario.id}.aiVerdictTag`,
                      currentScenario.aiVerdictTag
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-950 dark:text-white leading-snug">
                    {ti(
                      t,
                      `ownership.scenarios.${currentScenario.id}.aiHeadline`,
                      currentScenario.aiHeadline
                    )}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {ti(
                      t,
                      `ownership.scenarios.${currentScenario.id}.aiExplanation`,
                      currentScenario.aiExplanation
                    )}
                  </p>
                </div>
              </KineticStage>
            </div>

            {/* COLUMNA DERECHA (6 cols): ÚNICO PUNTO FOCAL DEL VIEWPORT (<BorderBeam>) — CURVA SVG A 36 MESES */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-9 bg-slate-50/60 dark:bg-[#050810]/70 flex flex-col justify-between gap-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    {t('ownership.projection_eyebrow')}
                  </span>
                  <h3 className="text-lg font-semibold tracking-tight text-slate-950 dark:text-white mt-0.5">
                    {t('ownership.projection_title')}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setStressCutActive((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono font-medium border transition-colors cursor-pointer shrink-0 ${
                    stressCutActive
                      ? 'bg-rose-600 text-white border-rose-500'
                      : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-white/[0.1] hover:border-rose-400/60 hover:text-rose-600 dark:hover:text-rose-300'
                  }`}
                >
                  {stressCutActive ? (
                    <Unlock className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {stressCutActive ? t('ownership.sim_restore') : t('ownership.sim_cut')}
                  </span>
                </button>
              </div>

              {/* Tarjeta Focal con único <BorderBeam> y gráfico SVG reactivo */}
              <div className="relative rounded-2xl bg-white dark:bg-[#0a0f1c] border border-slate-200/90 dark:border-white/[0.08] fx-inner-highlight p-4 sm:p-5 overflow-hidden">
                <BorderBeam color={stressCutActive ? '#f43f5e' : '#10b981'} />

                {/* Dot grid sutil en el fondo del gráfico */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 fx-dot-grid opacity-30 dark:opacity-20"
                />

                <div className="relative z-10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                        {t('ownership.chart_rent', 'Alquiler')} + {String(feePct)}%
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {t('ownership.chart_own', 'Sistema Propio ($0/mes)')}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                        stressCutActive
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {stressCutActive
                        ? t('ownership.status_cut_active', 'HTTP 402 · CORTE ACTIVO')
                        : 'HTTP 200 OK'}
                    </span>
                  </div>

                  {/* Curva SVG Escalable 0 -> 12 -> 24 -> 36 meses */}
                  <svg
                    viewBox="0 0 420 156"
                    className="w-full h-[148px] sm:h-[164px] overflow-visible"
                    role="img"
                    aria-label="Comparativa acumulada a 36 meses entre plataforma alquilada y sistema propio"
                  >
                    <defs>
                      <linearGradient id="ownershipRentFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {/* Guías horizontales discretas */}
                    <line
                      x1="24"
                      y1="36"
                      x2="392"
                      y2="36"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-white/[0.06]"
                      strokeDasharray="3 4"
                    />
                    <line
                      x1="24"
                      y1="82"
                      x2="392"
                      y2="82"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-white/[0.06]"
                      strokeDasharray="3 4"
                    />
                    <line
                      x1="24"
                      y1={chartBaseY}
                      x2="392"
                      y2={chartBaseY}
                      stroke="currentColor"
                      className="text-slate-300 dark:text-white/[0.12]"
                    />

                    {/* Área bajo curva de fuga */}
                    {!stressCutActive && <path d={rentAreaFull} fill="url(#ownershipRentFill)" />}

                    {/* Línea soberana plana (Sistema Propio: 0% comisiones / 0 cuotas) */}
                    <line
                      x1="24"
                      y1={chartBaseY}
                      x2="392"
                      y2={chartBaseY}
                      stroke="#10b981"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <circle cx="392" cy={chartBaseY} r="3.5" fill="#10b981" />

                    {/* Curva de fuga por alquiler + comisiones */}
                    {stressCutActive ? (
                      <>
                        <path
                          d={rentPathBeforeCut}
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={rentPathAfterCut}
                          fill="none"
                          stroke="#f43f5e"
                          strokeOpacity="0.35"
                          strokeWidth="1.8"
                          strokeDasharray="4 4"
                        />
                        {/* Marcador vertical de corte HTTP 402 */}
                        <line
                          x1="207"
                          y1="26"
                          x2="207"
                          y2={chartBaseY}
                          stroke="#f43f5e"
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                        />
                        <circle cx="207" cy={yM18} r="4.5" fill="#f43f5e" />
                        <text
                          x="215"
                          y="35"
                          className="fill-rose-600 dark:fill-rose-400 text-[9px] font-mono font-semibold"
                        >
                          {t('ownership.chart_suspended', '402 · SUSPENDIDA')}
                        </text>
                      </>
                    ) : (
                      <>
                        <path
                          d={rentPathFull}
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="transition-all duration-300"
                        />
                        <circle cx="146" cy={yM12} r="3" fill="#f43f5e" />
                        <circle cx="268" cy={yM24} r="3" fill="#f43f5e" />
                        <circle cx="392" cy={yM36} r="4" fill="#f43f5e" />
                      </>
                    )}

                    {/* Etiquetas de eje X */}
                    <text
                      x="24"
                      y="147"
                      className="fill-slate-400 dark:fill-slate-500 text-[9.5px] font-mono"
                    >
                      {t('ownership.month_0', 'MES 0')}
                    </text>
                    <text
                      x="146"
                      y="147"
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                    >
                      {t('ownership.year_1')}
                    </text>
                    <text
                      x="268"
                      y="147"
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                    >
                      {t('ownership.year_2')}
                    </text>
                    <text
                      x="392"
                      y="147"
                      textAnchor="end"
                      className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono font-semibold"
                    >
                      {t('ownership.year_3')}
                    </text>
                  </svg>

                  {/* Hitos acumulados Año 1 / Año 2 / Año 3 en fila tabular limpia */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/75 dark:border-white/[0.06]">
                    {[
                      { label: t('ownership.year_1'), amount: stats.drainYear1Formatted },
                      { label: t('ownership.year_2'), amount: stats.drainYear2Formatted },
                      { label: t('ownership.year_3'), amount: stats.drainYear3Formatted },
                    ].map((row) => (
                      <div key={row.label} className="space-y-0.5">
                        <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                          {row.label}
                        </div>
                        <div className="text-xs sm:text-[13px] font-mono font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                          -<KineticNumber formatted={row.amount} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dos métricas ejecutivas finales cara a cara */}
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={`fx-subcard-float fx-sheen-card rounded-2xl p-4 border ${
                    stressCutActive
                      ? 'bg-rose-500/10 border-rose-500/50'
                      : 'bg-white dark:bg-white/[0.025] border-slate-200/85 dark:border-white/[0.07]'
                  }`}
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {stressCutActive ? t('ownership.rent_offline') : t('ownership.rent_3y')}
                  </div>
                  <div className="text-lg sm:text-xl font-semibold font-mono text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
                    -<KineticNumber formatted={stats.drainYear3Formatted} />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {stressCutActive
                      ? t('ownership.rent_suspended')
                      : `${stats.monthlyDrainFormatted}/${t('ownership.month_abbr')}`}
                  </div>
                </div>

                <div className="fx-subcard-float fx-sheen-card rounded-2xl p-4 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] border border-emerald-600/30 dark:border-emerald-400/30">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {t('ownership.own_3y')}
                  </div>
                  <div className="text-lg sm:text-xl font-semibold font-mono text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">
                    +<KineticNumber formatted={stats.drainYear3Formatted} />
                  </div>
                  <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/75 mt-0.5">
                    {t('ownership.own_zero_fee')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              3. MATRIZ TÉCNICA DE 4 EJES CON STRETCHY PILL + RAYOS X CLI
             ============================================================ */}
          <div
            data-tactical-matrix="true"
            className="relative z-10 border-t border-slate-200/85 dark:border-white/[0.07] p-6 sm:p-8 lg:px-9 space-y-5 bg-white/60 dark:bg-white/[0.015]"
          >
            {/* Haces láser horizontales bifurcados izquierda/derecha exactamente sobre el borde divisor */}
            <LaserSeamLine
              axis="x"
              tone={stressCutActive ? 'rose' : 'emerald'}
              durationSec={10}
              delaySec={-3.2}
              className="inset-x-0 top-0 z-10"
            />
            <LaserSeamLine
              axis="x"
              reverse
              tone={stressCutActive ? 'rose' : 'emerald'}
              durationSec={12.5}
              delaySec={-6.4}
              className="inset-x-0 top-0 z-10"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <StretchyPillTabs
                ariaLabel="Ejes técnicos de propiedad de software"
                activeId={selectedAxis}
                onSelect={(id) => setSelectedAxis(id as AxisId)}
                items={QUESTION_PILLARS.map((pillar) => ({
                  id: pillar.id,
                  label: ti(t, `ownership.pillars.${pillar.id}.axisTitle`, pillar.axisTitle),
                }))}
                containerClassName="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 dark:bg-[#0b111e] p-1 border border-slate-200/90 dark:border-white/[0.09] fx-inner-highlight"
                buttonClassName="px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer"
                inactiveButtonClassName="text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100"
                defaultPillBgClass="bg-slate-900 dark:bg-emerald-500/18 dark:ring-1 dark:ring-emerald-400/45"
                defaultActiveTextClass="text-white dark:text-emerald-300"
                radiusPx={8}
              />

              <button
                type="button"
                aria-pressed={showTechXray}
                onClick={() => setShowTechXray((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-mono font-medium transition-colors cursor-pointer border ${
                  showTechXray
                    ? 'bg-emerald-600 text-white border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/50'
                    : 'bg-transparent text-slate-600 dark:text-slate-300 border-slate-200/90 dark:border-white/[0.1] hover:text-slate-950 dark:hover:text-emerald-300 hover:border-slate-300 dark:hover:border-emerald-400/35'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{showTechXray ? t('ownership.xray_hide') : t('ownership.xray_show')}</span>
              </button>
            </div>

            <KineticStage activeKey={activePillar.id}>
              <div data-kinetic-item className="space-y-4">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                  {ti(t, `ownership.pillars.${activePillar.id}.question`, activePillar.question)}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Plataforma Alquilada */}
                  <div className="fx-subcard-float rounded-2xl p-4 sm:p-5 bg-slate-50/90 dark:bg-white/[0.02] border border-slate-200/85 dark:border-white/[0.07] space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                        <X className="w-3.5 h-3.5 text-rose-500" />
                        {t('ownership.rent_platform_label')}
                      </span>
                      <span className="font-mono text-[11px] text-rose-600 dark:text-rose-400 tabular-nums">
                        {t('ownership.your_control')}: {activePillar.rentControlPct}%
                      </span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-slate-200/90 dark:bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-rose-500/80 transition-all duration-300"
                        style={{ width: `${Math.max(4, activePillar.rentControlPct)}%` }}
                      />
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {ti(
                        t,
                        `ownership.pillars.${activePillar.id}.rentPain`,
                        activePillar.rentPain
                      )}
                    </p>
                  </div>

                  {/* Sistema Propio ExePaginasWeb */}
                  <div className="fx-subcard-float fx-sheen-card rounded-2xl p-4 sm:p-5 bg-emerald-500/[0.04] dark:bg-emerald-500/[0.05] border border-emerald-600/25 dark:border-emerald-400/25 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-white">
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        {t('ownership.own_platform_label')}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {t('ownership.your_control')}: 100%
                      </span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-emerald-500/15 overflow-hidden">
                      <div className="h-full w-full rounded-full bg-emerald-500" />
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {ti(t, `ownership.pillars.${activePillar.id}.ownGain`, activePillar.ownGain)}
                    </p>
                  </div>
                </div>

                {showTechXray && (
                  <div className="rounded-xl bg-[#070b14] border border-white/[0.08] p-4 font-mono text-xs space-y-1.5 text-slate-300">
                    <div className="text-slate-400">{activePillar.terminalCmd}</div>
                    <div className="text-rose-400">
                      {ti(
                        t,
                        `ownership.pillars.${activePillar.id}.terminalRentOut`,
                        activePillar.terminalRentOut
                      )}
                    </div>
                    <div className="text-emerald-400">
                      {ti(
                        t,
                        `ownership.pillars.${activePillar.id}.terminalOwnOut`,
                        activePillar.terminalOwnOut
                      )}
                    </div>
                  </div>
                )}
              </div>
            </KineticStage>
          </div>
        </div>

        {/* ============================================================
            4. FRANJA SOBRIA DE PROPIEDAD REAL Y ACCIÓN DIRECTA (<Magnetic>)
           ============================================================ */}
        <div
          data-notarial-seal="true"
          data-deliverable="Transferencia de Repositorio GitHub"
          className="fx-sheen-card fx-inner-highlight rounded-2xl bg-white/90 dark:bg-[#080c15]/90 border border-slate-200/85 dark:border-white/[0.08] px-6 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
        >
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="space-y-0.5">
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                {t('ownership.seal_badge')}
              </div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                {t('ownership.seal_title')}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('ownership.seal_desc')}
              </p>
            </div>
          </div>

          <Magnetic>
            <a
              href={whatsappAuditUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('contact_whatsapp_clicked', {
                  source: 'ownership_notarial_seal_cta',
                })
              }
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                setCtaGlow({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                  active: true,
                })
              }}
              onPointerLeave={() => setCtaGlow((prev) => ({ ...prev, active: false }))}
              className="group relative inline-flex items-center justify-center rounded-2xl p-[1.5px] overflow-hidden shrink-0 transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] shadow-[0_0_35px_-6px_rgba(16,185,129,0.55),0_0_20px_-4px_rgba(34,211,238,0.45)] hover:shadow-[0_0_48px_-4px_rgba(34,211,238,0.8),0_0_28px_-2px_rgba(16,185,129,0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              {/* Halo cuántico orbital giratorio (borde láser prismático) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[100%] animate-[spin_3.6s_linear_infinite] bg-[conic-gradient(from_0deg,#34d399_0%,#22d3ee_25%,#a855f7_50%,#f43f5e_75%,#34d399_100%)] opacity-90 group-hover:opacity-100 transition-opacity"
              />

              {/* Núcleo de cristal oscuro obsidian + reflejo especular */}
              <span className="relative flex items-center gap-3 px-5 py-3 rounded-[14.5px] bg-[#040b16] text-white overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                {/* Spotlight reactivo al cursor */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: ctaGlow.active ? 1 : 0.35,
                    background: `radial-gradient(120px circle at ${ctaGlow.x}% ${ctaGlow.y}%, rgba(34,211,238,0.38), rgba(16,185,129,0.18) 45%, transparent 75%)`,
                  }}
                />

                {/* Destello diagonal continuo */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-linear-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg]"
                />

                {/* Micro-LED de estado en vivo */}
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-linear-to-tr from-emerald-400 to-cyan-300 shadow-[0_0_8px_#34d399]" />
                </span>

                {/* Texto principal con gradiente nítido */}
                <span className="relative text-xs sm:text-sm font-black tracking-wide bg-linear-to-r from-white via-cyan-100 to-emerald-200 bg-clip-text text-transparent">
                  {t('ownership.seal_cta')}
                </span>

                {/* Cápsula cinética de flecha */}
                <span className="relative w-7 h-7 rounded-xl bg-linear-to-br from-emerald-400 to-cyan-400 text-slate-950 flex items-center justify-center shadow-[0_0_14px_rgba(34,211,238,0.65)] group-hover:shadow-[0_0_20px_rgba(52,211,153,0.9)] transition-all duration-300">
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}

export default OwnershipVsSubscription
