/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import { motion } from 'framer-motion'
import {
  Sparkles,
  Sun,
  Moon,
  ArrowLeft,
  Volume2,
  VolumeX,
  Coins,
  Calendar,
  MessageCircle,
  ShieldCheck,
  Terminal,
  Server,
  HardDrive,
} from 'lucide-react'
import {
  CyberPlanBasic,
  CyberPlanAdvanced,
  CyberPlanPremium,
} from '@/components/ui/MagnificentIcons'
import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import HudButton from '@/components/HudButton'
import { useTypewriter } from '../../hooks/useTypewriter'
import { PLAN_CATALOG } from '../../core/domain/planCatalog'
import { MAINTENANCE_PLANS, UNIFIED_PRICING } from '@/shared/pricing-catalog'
import { useTheme } from '../../core/theme/ThemeContext'
import LanguageSwitcher from '../layout/LanguageSwitcher'
import type { PlanData } from './PlanCard'
import PlanGrid from './PlanGrid'
import CheckoutModal from './CheckoutModal'
import StoreNexusBackground from './StoreNexusBackground'
import StoreTelemetryHUD from './StoreTelemetryHUD'
import PlanComparisonMatrix from './PlanComparisonMatrix'
import StoreGuarantees from './StoreGuarantees'
import { storeAudio } from '../../core/utils/storeAudio'
import { getWhatsAppUrl } from '../../core/utils/whatsappUtils'
import { toast } from 'sonner'
import { createRevealTransition, MOTION } from '@/lib/motion'

const formatARS = (n: number) => '$' + n.toLocaleString('es-AR').replaceAll(',', '.')
const formatUSD = (n: number) => '$' + n

import type { TFunction } from 'i18next'

function getStorePlans(t: TFunction): PlanData[] {
  const configs = [
    {
      id: 'mantenimiento-basico',
      title: t('store.abono_basico_title'),
      description: t('store.abono_basico_desc'),
      icon: CyberPlanBasic,
      color: 'from-blue-400 to-cyan-400',
      shadow: 'shadow-cyan-500/20',
      border: 'border-cyan-500/30',
      features: [
        t('store.abono_basico_feat_1'),
        t('store.abono_basico_feat_2'),
        t('store.abono_basico_feat_3'),
        t('store.abono_basico_feat_4'),
        t('store.abono_basico_feat_5'),
      ],
      popular: false,
    },
    {
      id: 'mantenimiento-avanzado',
      title: t('store.abono_avanzado_title'),
      description: t('store.abono_avanzado_desc'),
      icon: CyberPlanAdvanced,
      color: 'from-cyan-400 to-purple-500',
      shadow: 'shadow-purple-500/30',
      border: 'border-purple-500/50',
      features: [
        t('store.abono_avanzado_feat_1'),
        t('store.abono_avanzado_feat_2'),
        t('store.abono_avanzado_feat_3'),
        t('store.abono_avanzado_feat_4'),
        t('store.abono_avanzado_feat_5'),
        t('store.abono_avanzado_feat_6'),
      ],
      popular: true,
    },
    {
      id: 'mantenimiento-premium',
      title: t('store.abono_premium_title'),
      description: t('store.abono_premium_desc'),
      icon: CyberPlanPremium,
      color: 'from-purple-500 to-pink-500',
      shadow: 'shadow-pink-500/20',
      border: 'border-pink-500/30',
      features: [
        t('store.abono_premium_feat_1'),
        t('store.abono_premium_feat_2'),
        t('store.abono_premium_feat_3'),
        t('store.abono_premium_feat_4'),
        t('store.abono_premium_feat_5'),
      ],
      popular: false,
    },
  ]

  return configs.map((p) => {
    const entry = PLAN_CATALOG.find((c) => c.id === p.id)
    const rawARS = entry?.precio ?? 0
    const rawUSD = entry?.precioUSD ?? 0
    return {
      ...p,
      rawPriceARS: rawARS,
      rawPriceUSD: rawUSD,
      price: formatARS(rawARS),
      priceUSD: formatUSD(rawUSD),
      period: t('store.period_month'),
    }
  })
}

export default function StorePage() {
  const { t } = useTranslation()
  const router = useRouter()
  const navigate = (path: string) => router.push(path)
  const { theme, setTheme } = useTheme()
  const [selectedPlan, setSelectedPlan] = useState<PlanData | null>(null)

  const plans = useMemo(() => getStorePlans(t), [t])

  // Interactive controls
  const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS')
  const [isAnnual, setIsAnnual] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)

  // guardrail-ok(useEffect): sync selected plan/currency from URL params on mount
  useEffect(() => {
    setSoundEnabled(storeAudio.isEnabled())
  }, [])

  const fullText = t('store.gestion_abonos') || 'Gestión de abonos para clientes activos de'
  const { typedText: displayedText } = useTypewriter(fullText, { typingSpeed: 30 })

  const isDark = theme === 'dark'

  const handleToggleTheme = () => {
    storeAudio.playToggle()
    const nextTheme = isDark ? 'light' : 'dark'
    setTheme(nextTheme)
    toast.success(nextTheme === 'light' ? '☀️ Tema Claro Activado' : '🌙 Tema Oscuro Activado')
  }

  const handleToggleSound = () => {
    const nextVal = storeAudio.toggle()
    setSoundEnabled(nextVal)
    if (nextVal) {
      storeAudio.playHover()
      toast.success('🔊 Efectos de sonido activados')
    } else {
      toast.info('🔇 Efectos de sonido silenciados')
    }
  }

  const handleCurrencyChange = (curr: 'ARS' | 'USD') => {
    storeAudio.playToggle()
    setCurrency(curr)
  }

  const handleBillingChange = (annual: boolean) => {
    storeAudio.playToggle()
    setIsAnnual(annual)
  }

  return (
    <div className="min-h-screen relative overflow-x-clip bg-background pt-5 pb-28 sm:py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-500">
      {/* Dynamic 3D Quantum Cyber Grid & Aurora Background */}
      <StoreNexusBackground />

      <div className="relative max-w-7xl mx-auto z-10 space-y-10">
        {/* NAVEGACIÓN SUPERIOR ELEGANTE */}
        <header className="relative z-30 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 max-w-6xl mx-auto pt-2">
          <HudButton
            label={t('store.volver_inicio')}
            variant="secondary"
            size="sm"
            onClick={() => {
              storeAudio.playHover()
              navigate('/')
            }}
            icon={<ArrowLeft className="w-4 h-4 text-accent-cyan" />}
            iconPosition="left"
          />

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <div className="p-1 rounded-2xl bg-card/80 backdrop-blur-xl border border-border text-foreground hover:border-accent-cyan transition-all shadow-md flex items-center">
              <LanguageSwitcher />
            </div>

            {/* Audio Toggle */}
            <button
              type="button"
              onClick={handleToggleSound}
              title={soundEnabled ? 'Silenciar sonidos' : 'Activar efectos de sonido'}
              className="p-2.5 rounded-2xl bg-card/80 backdrop-blur-xl border border-border text-foreground hover:border-accent-cyan transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-accent-cyan" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              )}
              <span className="text-xs font-mono hidden sm:inline">
                {soundEnabled ? t('store.audio_on') : t('store.audio_mute')}
              </span>
              <span className="sr-only sm:hidden">
                {soundEnabled ? 'Silenciar sonidos' : 'Activar efectos de sonido'}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={handleToggleTheme}
              title={isDark ? 'Cambiar a Tema Claro (Sol)' : 'Cambiar a Tema Oscuro (Luna)'}
              className="p-2.5 rounded-2xl bg-card/80 backdrop-blur-xl border border-border text-foreground hover:border-accent-cyan transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-400" aria-hidden="true" />
              )}
              <span className="hidden sm:inline text-xs font-bold font-mono">
                {isDark ? `☀️ ${t('store.tema_claro')}` : `🌙 ${t('store.tema_oscuro')}`}
              </span>
            </button>
          </div>
        </header>

        {/* HERO HEADLINE & BADGE */}
        <section className="text-center pt-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan text-xs font-mono font-bold tracking-[0.25em] uppercase mb-4 shadow-lg shadow-accent-cyan/10">
              <ShieldCheck className="w-4 h-4" />
              <span>{t('store.portal_clientes')} • CLOUD NEXUS</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-display font-bold leading-tight text-slate-900 dark:text-white mb-6 tracking-tight">
              <span className="bg-linear-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                {t('store.subtitulo')}
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto mb-8 leading-relaxed font-medium">
              {t('store.descripcion')}
            </p>
          </motion.div>

          {/* TELEMETRY HUD */}
          <StoreTelemetryHUD />

          {/* CONTROLES DINÁMICOS: MONEDA & CICLO DE FACTURACIÓN */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mb-12"
          >
            {/* Currency Selector */}
            <div className="inline-flex items-center gap-1.5 bg-card/90 backdrop-blur-xl border border-border rounded-2xl p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => handleCurrencyChange('ARS')}
                className={`px-4 py-2 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  currency === 'ARS'
                    ? 'btn-soft-violet text-accent-violet'
                    : 'text-foreground/70 hover:text-foreground'
                }`}
              >
                <Coins size={14} />
                <span>ARS ($)</span>
              </button>
              <button
                type="button"
                onClick={() => handleCurrencyChange('USD')}
                className={`px-4 py-2 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  currency === 'USD'
                    ? 'btn-soft-violet text-accent-violet'
                    : 'text-foreground/70 hover:text-foreground'
                }`}
              >
                <Coins size={14} />
                <span>USD (u$s)</span>
              </button>
            </div>

            {/* Billing Frequency Selector */}
            <div className="inline-flex items-center gap-1.5 bg-card/90 backdrop-blur-xl border border-border rounded-2xl p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => handleBillingChange(false)}
                className={`px-4 py-2 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isAnnual
                    ? 'bg-muted text-foreground border border-border shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Calendar size={14} />
                <span>{t('store.mensual')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleBillingChange(true)}
                className={`px-4 py-2 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  isAnnual
                    ? 'btn-soft-violet text-accent-violet'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{t('store.anual')}</span>
                <span className="text-[10px] font-black uppercase bg-emerald-400 text-slate-950 px-2 py-0.5 rounded-full shadow-sm">
                  {t('store.descuento_anual')}
                </span>
              </button>
            </div>
          </motion.div>

          {/* PLAN CARDS GRID */}
          <PlanGrid
            plans={plans}
            currency={currency}
            isAnnual={isAnnual}
            onSelectPlan={setSelectedPlan}
          />

          {/* DETAILED COMPARISON MATRIX */}
          <PlanComparisonMatrix />
        </section>

        {/* SECCIÓN #LINUX EN TIENDA ONLINE: GUARDIA SSH, TERMINALES POS & SERVIDORES LOCALES */}
        <section id="linux" className="scroll-mt-24 max-w-6xl mx-auto">
          <div className="rounded-3xl border border-emerald-500/30 bg-card/90 backdrop-blur-xl p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-border">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-mono text-[11px] font-bold uppercase tracking-wider mb-3">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{t('store.linux_division_badge')}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-foreground tracking-tight">
                  {t('store.linux_title')}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-2xl">
                  {t('store.linux_desc')}
                </p>
              </div>
              <HudButton
                label={t('store.linux_portal_cta')}
                variant="secondary"
                size="sm"
                onClick={() => navigate('/linux')}
                icon={<Terminal className="w-4 h-4 text-emerald-500" />}
                iconPosition="left"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Módulo 1: Guardia Remota SSH (Mensual) */}
              <div className="rounded-2xl border border-border bg-background/60 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400 mb-2">
                    <span>{t('store.linux_module1_badge')}</span>
                    <span>{t('store.monthly')}</span>
                  </div>
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Guardia SSH & S.M.A.R.T.</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Monitoreo predictivo de discos SSD/NVMe, parches de seguridad en horario
                    nocturno y soporte remoto por túnel encriptado.
                  </p>
                  <div className="mt-4 text-2xl font-mono font-black text-foreground">
                    {currency === 'ARS'
                      ? formatARS(
                          isAnnual
                            ? Math.round(MAINTENANCE_PLANS['mantenimiento-basico'].numericARS * 0.8)
                            : MAINTENANCE_PLANS['mantenimiento-basico'].numericARS
                        )
                      : formatUSD(
                          isAnnual
                            ? Math.round(
                                MAINTENANCE_PLANS['mantenimiento-basico'].numericUsdAr * 0.8
                              )
                            : MAINTENANCE_PLANS['mantenimiento-basico'].numericUsdAr
                        )}
                    <span className="text-xs font-normal text-muted-foreground"> /mes</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const basePlan = plans[0]
                    if (basePlan) {
                      setSelectedPlan({
                        ...basePlan,
                        title: 'Guardia Linux SSH & Salud S.M.A.R.T.',
                        description:
                          'Monitoreo preventivo de terminales Linux POS, parches nocturnos y soporte remoto.',
                      })
                    }
                  }}
                  className="mt-5 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  Activar Guardia Linux
                </button>
              </div>

              {/* Módulo 2: Terminal Linux POS / Migración PC */}
              <div className="rounded-2xl border border-border bg-background/60 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase text-cyan-600 dark:text-cyan-400 mb-2">
                    <span>APROVISIONAMIENTO</span>
                    <span>{t('store.one_time')}</span>
                  </div>
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-cyan-500 shrink-0" />
                    <span>Terminal POS / Rescate PC</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Modo quiosco en 4.5s sobre tu PC actual, reglas fijas para impresoras térmicas
                    ESC/POS, $0 licencias y pendrive físico de rescate.
                  </p>
                  <div className="mt-4 text-2xl font-mono font-black text-foreground">
                    {currency === 'ARS'
                      ? UNIFIED_PRICING['linux-pos'].setup.ARS_PYME
                      : UNIFIED_PRICING['linux-pos'].setup.USD_INTL}
                    <span className="text-xs font-normal text-muted-foreground">
                      {' '}
                      {t('store.one_time_short')}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/cotizador?plan=linux&type=linux-pos&currency=${currency}`)
                  }
                  className="mt-5 w-full py-2.5 rounded-xl border border-border hover:border-cyan-500 text-foreground font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  Cotizar Flota / Caja
                </button>
              </div>

              {/* Módulo 3: Nodo Servidor Local LAN */}
              <div className="rounded-2xl border border-border bg-background/60 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase text-purple-600 dark:text-purple-400 mb-2">
                    <span>CONTINUIDAD 24/7</span>
                    <span>{t('store.one_time')}</span>
                  </div>
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <Server className="w-4 h-4 text-purple-500 shrink-0" />
                    <span>Servidor Local LAN Offline</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Nodo Linux en tu local con PostgreSQL (&lt;0.4ms) y réplica asíncrona hacia la
                    nube para operar sin depender de internet.
                  </p>
                  <div className="mt-4 text-2xl font-mono font-black text-foreground">
                    {currency === 'ARS'
                      ? UNIFIED_PRICING['linux-lan-server'].setup.ARS_PYME
                      : UNIFIED_PRICING['linux-lan-server'].setup.USD_INTL}
                    <span className="text-xs font-normal text-muted-foreground">
                      {' '}
                      {t('store.one_time_short')}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/cotizador?plan=linux&type=edge-server&currency=${currency}`)
                  }
                  className="mt-5 w-full py-2.5 rounded-xl border border-border hover:border-purple-500 text-foreground font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  Configurar Nodo LAN
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* TRUST GUARANTEES & FAQS */}
        <StoreGuarantees />

        {/* VIP CLIENT PORTAL & CONCIERGE CTA */}
        <section className="flex justify-center pb-16">
          <motion.div
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.04)}
            className="relative bg-card/85 backdrop-blur-xl border border-border/80 rounded-2xl p-8 sm:p-12 shadow-xl max-w-xl w-full text-center overflow-hidden"
          >
            {/* Ambient Background Aura */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-accent-cyan/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={MOTION.reveal.viewport}
              transition={createRevealTransition(0.1)}
              className="mx-auto w-16 h-16 mb-6 bg-linear-to-br from-indigo-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/25"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Sparkles className="w-10 h-10 text-white" />
              </motion.div>
            </motion.div>

            <div className="mb-8">
              <p className="text-lg sm:text-xl text-foreground mb-3 font-medium min-h-12">
                {displayedText}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="inline-block w-0.5 h-5 bg-indigo-400 ml-1 align-middle"
                />
              </p>

              <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-cyan" />
                <span className="text-3xl sm:text-4xl font-black bg-linear-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent font-montserrat">
                  ExeSistemasWEB
                </span>
                <Sparkles className="w-5 h-5 text-accent-magenta" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <motion.a
                href="/login"
                onClick={(e) => {
                  e.preventDefault()
                  storeAudio.playHover()
                  navigate('/login')
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="w-full sm:w-auto flex-1 py-4 px-6 btn-gradient-cta rounded-2xl text-white font-bold text-sm text-center transition-all shadow-xl shadow-purple-500/40 cursor-pointer"
              >
                Acceder al Portal de Clientes
              </motion.a>

              <motion.a
                href={getWhatsAppUrl(
                  'Hola ExeSistemasWEB, quiero consultar por los abonos de mantenimiento'
                )}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="w-full sm:w-auto py-4 px-5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-2xl text-emerald-700 dark:text-emerald-400 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Concierge</span>
              </motion.a>
            </div>
          </motion.div>
        </section>
      </div>

      {/* Checkout Modal */}
      {selectedPlan && <CheckoutModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} />}
    </div>
  )
}
