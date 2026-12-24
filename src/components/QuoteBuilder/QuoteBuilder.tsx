/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence, useMotionValue, useMotionTemplate } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { ti } from '@/core/i18n/typedT'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Send,
  MessageCircle,
  Layout,
  ShoppingCart,
  Calendar,
  Code,
  Smartphone,
  ChevronRight,
  Sparkles,
  Coins,
  Star,
  Info,
  ShieldCheck,
  Terminal,
  Server,
} from 'lucide-react'
import SiteHeader from '../layout/SiteHeader'
import MobileQuoteView from '@/components/mobile/MobileQuoteView'
import HudButton from '@/components/HudButton'
import ExeFeatureList from '@/components/ui/ExeFeatureList'
import dynamic from 'next/dynamic'
import { MOTION } from '@/lib/motion'
import { UNIFIED_PRICING } from '@/shared/pricing-catalog'
import {
  calculateQuoteTotalCents,
  formatQuoteMoney,
  getAddonPriceCents,
  getDesignPriceCents,
  getIncludedAddonsForProject,
  getProjectPriceCents,
  isAddonApplicableToProject,
} from '@/shared/quote-pricing'

const Quote3DCanvas = dynamic(() => import('./Quote3DCanvas'), { ssr: false })

interface PlanData {
  id: string
  name: string
  description: string
  setup: { ARS: string; USD: string }
  monthly: { ARS: string; USD: string }
  features: string[]
  popular: boolean
  icon: typeof Layout
}

function getPlans(t: (key: string) => string): PlanData[] {
  return [
    {
      id: 'plan-landing',
      name: t('cotizador.plan_landing_name'),
      description: t('cotizador.plan_landing_desc'),
      setup: {
        ARS: UNIFIED_PRICING['landing-express'].setup.ARS_PYME,
        USD: UNIFIED_PRICING['landing-express'].setup.USD_INTL,
      },
      monthly: {
        ARS: UNIFIED_PRICING['landing-express'].monthly.ARS_PYME.replace(/\/mes$/, ''),
        USD: UNIFIED_PRICING['landing-express'].monthly.USD_INTL.replace(/\/mes$/, ''),
      },
      features: [
        t('cotizador.plan_landing_feat_1'),
        t('cotizador.plan_landing_feat_2'),
        t('cotizador.plan_landing_feat_3'),
        t('cotizador.plan_landing_feat_4'),
        t('cotizador.plan_landing_feat_5'),
        t('cotizador.plan_landing_feat_6'),
      ],
      popular: false,
      icon: Layout,
    },
    {
      id: 'plan-ecommerce',
      name: t('cotizador.plan_ecommerce_name'),
      description: t('cotizador.plan_ecommerce_desc'),
      setup: {
        ARS: UNIFIED_PRICING['tienda-turnos'].setup.ARS_PYME,
        USD: UNIFIED_PRICING['tienda-turnos'].setup.USD_INTL,
      },
      monthly: {
        ARS: UNIFIED_PRICING['tienda-turnos'].monthly.ARS_PYME.replace(/\/mes$/, ''),
        USD: UNIFIED_PRICING['tienda-turnos'].monthly.USD_INTL.replace(/\/mes$/, ''),
      },
      features: [
        t('cotizador.plan_ecommerce_feat_1'),
        t('cotizador.plan_ecommerce_feat_2'),
        t('cotizador.plan_ecommerce_feat_3'),
        t('cotizador.plan_ecommerce_feat_4'),
        t('cotizador.plan_ecommerce_feat_5'),
        t('cotizador.plan_ecommerce_feat_6'),
      ],
      popular: true,
      icon: ShoppingCart,
    },
    {
      id: 'plan-linux',
      name: t('cotizador.plan_linux_name'),
      description: t('cotizador.plan_linux_desc'),
      setup: {
        ARS: UNIFIED_PRICING['linux-pos'].setup.ARS_PYME,
        USD: UNIFIED_PRICING['linux-pos'].setup.USD_INTL,
      },
      monthly: {
        ARS: UNIFIED_PRICING['linux-pos'].monthly.ARS_PYME.replace(/\/mes$/, ''),
        USD: UNIFIED_PRICING['linux-pos'].monthly.USD_INTL.replace(/\/mes$/, ''),
      },
      features: [
        t('cotizador.plan_linux_feat_1'),
        t('cotizador.plan_linux_feat_2'),
        t('cotizador.plan_linux_feat_3'),
        t('cotizador.plan_linux_feat_4'),
        t('cotizador.plan_linux_feat_5'),
        t('cotizador.plan_linux_feat_6'),
      ],
      popular: false,
      icon: Terminal,
    },
  ]
}

type ProjectCategory = 'web' | 'software' | 'linux'

interface ProjectType {
  id: string
  category: ProjectCategory
  label: string
  icon: typeof Layout
  description: string
}

const PROJECT_CATEGORY_META: readonly { id: ProjectCategory; title: string; subtitle: string }[] = [
  {
    id: 'web',
    title: 'Presencia Web',
    subtitle: 'Sitios rápidos y propios para captar clientes y validar propuestas',
  },
  {
    id: 'software',
    title: 'Ventas, Reservas & Software',
    subtitle: 'Plataformas transaccionales, automatización IA y sistemas a medida',
  },
  {
    id: 'linux',
    title: 'División Linux & Hardware',
    subtitle: 'Estaciones de caja sin licencias y servidores locales offline-first',
  },
]

const PROJECT_TYPES: ProjectType[] = [
  {
    id: 'landing',
    category: 'web',
    label: 'Landing Page',
    icon: Layout,
    description: 'Sitio de una página, ideal para campañas o presentación',
  },
  {
    id: 'institucional',
    category: 'web',
    label: 'Sitio Web Institucional',
    icon: Smartphone,
    description: '5-10 páginas, diseño profesional y blog autogestionable',
  },
  {
    id: 'reservas',
    category: 'software',
    label: 'Sistema de Reservas / Turnos',
    icon: Calendar,
    description: 'Calendario, turnos, señas online y disponibilidad en tiempo real',
  },
  {
    id: 'ecommerce',
    category: 'software',
    label: 'Tienda Online E-Commerce',
    icon: ShoppingCart,
    description: 'Catálogo autogestionable, carrito, pasarela de pagos y stock',
  },
  {
    id: 'automatizacion',
    category: 'software',
    label: 'Automatización IA & Flujos (n8n)',
    icon: Sparkles,
    description: 'Bots en WhatsApp/web, clasificación de leads y conexión automática con CRM',
  },
  {
    id: 'webapp',
    category: 'software',
    label: 'Aplicación Web / SaaS / CRM',
    icon: Code,
    description: 'Software a medida con usuarios, roles, dashboards y lógica de negocio propia',
  },
  {
    id: 'linux-pos',
    category: 'linux',
    label: 'Terminal Linux POS',
    icon: Terminal,
    description:
      'PCs de caja o mostrador en modo quiosco blindado, arranque en 4.5s y USB de rescate',
  },
  {
    id: 'edge-server',
    category: 'linux',
    label: 'Servidor Local LAN Offline',
    icon: Server,
    description:
      'Nodo Linux en red local (LAN) con PostgreSQL y réplica asíncrona para operar sin internet',
  },
]

interface Feature {
  id: string
  label: string
  popular?: boolean
  hasAsterisk?: boolean
  description: string
}

const FEATURES: Feature[] = [
  {
    id: 'admin',
    label: 'Panel Administrador',
    popular: true,
    description: 'Gestión total de contenidos, publicaciones y clientes a medida.',
  },
  {
    id: 'payments',
    label: 'Pasarela de Pagos',
    hasAsterisk: true,
    description:
      'Integración técnica de cobros (Mercado Pago, Stripe). Comisiones y alta comercial a cargo de la pasarela.*',
  },
  {
    id: 'kiosk_pos',
    label: 'Modo Quiosco Linux + Impresora Térmica ESC/POS',
    popular: true,
    description:
      'Sesión dedicada sin escritorio distractivo y reglas udev persistentes para impresoras térmicas y lectores de códigos.',
  },
  {
    id: 'offline_node',
    label: 'Nodo Servidor Local Offline-First (LAN)',
    description:
      'Motor PostgreSQL local con cola de sincronización asíncrona para operar con 0% de interrupción ante cortes de internet.',
  },
  {
    id: 'rescue_usb',
    label: 'Kit Pendrive USB Booteable de Rescate',
    description:
      'Imagen física en vivo (Ventoy + Timeshift) configurada para restaurar el sistema completo en 3 minutos.',
  },
  {
    id: 'domain',
    label: 'Registro / Gestión de Dominio',
    hasAsterisk: true,
    description:
      'Gestión y alta anual (.com / .com.ar). Sujeto a disponibilidad en registrador oficial.*',
  },
  {
    id: 'chatbot',
    label: 'Chatbot con IA',
    hasAsterisk: true,
    description:
      'Entrenamiento del bot y prompt a medida. Consumo de API / Tokens mediante cuenta propia del cliente.*',
  },
  {
    id: 'database',
    label: 'Base de Datos Cloud',
    description: 'Almacenamiento seguro, copias de seguridad y esquemas relacionales optimizados.',
  },
  {
    id: 'api',
    label: 'API / Integraciones Externas',
    hasAsterisk: true,
    description:
      'Conexión con ERP, CRM o APIs externas. API Keys/licencias de terceros a cargo del cliente o evaluadas según complejidad.*',
  },
  {
    id: 'dashboard',
    label: 'Dashboard con Gráficos',
    description: 'Métricas clave, reportes visuales y analítica interactiva.',
  },
  {
    id: 'multicurrency',
    label: 'Multimoneda',
    description: 'Cotizaciones automáticas y conversión de divisas en tiempo real.',
  },
  {
    id: 'i18n',
    label: 'Multi-idioma',
    description: 'Internacionalización completa (ES, EN, PT, etc.) con selector integrado.',
  },
  {
    id: 'notifications',
    label: 'Notificaciones Email & Mail Corp.',
    hasAsterisk: true,
    description:
      'Emails transaccionales y casillas de empresa (Google Workspace, Zoho, Resend). Costos de suscripción según proveedor.*',
  },
  {
    id: 'roles',
    label: 'Usuarios y Roles',
    description:
      'Permisos granulares, autenticación y niveles de acceso (Admin, Operador, Cliente).',
  },
]

const DESIGN_TIERS = [
  {
    id: 'template',
    label: 'Template Personalizado',
    description: 'Sobre base existente, colores y contenido',
  },
  {
    id: 'custom',
    label: 'Diseño UI/UX desde Cero',
    description: 'Wireframes, prototipo, diseño exclusivo',
  },
  {
    id: 'branding',
    label: 'Branding Completo',
    description: 'Logo, paleta, tipografía, identidad visual',
  },
]

const WHAATSAPP_NUMBER = '5493416874786'

interface Particle {
  id: number
  x: number
  y: number
  color: string
  size: number
  rotation: number
  shape: number
  duration: number
  delay: number
}

function getParticleBorderRadius(shape: number): string {
  if (shape === 0) return '50%'
  if (shape === 1) return '2px'
  return '30% 70% 70% 30% / 30% 30% 70% 70%'
}

function useCardSpotlight() {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  function handleMouseMove(e: React.MouseEvent) {
    const { left, top } = e.currentTarget.getBoundingClientRect()
    mouseX.set(e.clientX - left)
    mouseY.set(e.clientY - top)
  }

  function handleMouseLeave() {
    mouseX.set(0)
    mouseY.set(0)
  }

  return { mouseX, mouseY, handleMouseMove, handleMouseLeave }
}

function createPrng(seed: number) {
  let s = (seed ^ 0x9e3779b9) >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let z = s
    z = Math.imul(z ^ (z >>> 15), z | 1)
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61)
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296
  }
}

function ConfettiBurst({
  trigger,
  intensity = 24,
}: Readonly<{ trigger: number; intensity?: number }>) {
  const [particles, setParticles] = useState<Particle[]>([])
  // guardrail-ok(useEffect): sync quote selection with URL/state
  useEffect(() => {
    const nextRand = createPrng(trigger * 10007 + 37)
    setParticles(
      Array.from({ length: intensity }).map((_, i) => {
        const angle = (i / intensity) * Math.PI * 2 + (nextRand() - 0.5) * 0.5
        const distance = 60 + nextRand() * (intensity <= 24 ? 120 : 200)
        const colors = ['#22d3ee', '#ec4899', '#f59e0b', '#10b981', '#8b5cf6', '#f97316']
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 30,
          color: colors[i % colors.length]!,
          size: 3 + nextRand() * 7,
          rotation: nextRand() * 720,
          shape: i % 3,
          duration: 0.5 + nextRand() * 0.6,
          delay: nextRand() * 0.12,
        }
      })
    )
  }, [trigger, intensity])

  return (
    <div className="absolute inset-0 pointer-events-none z-50" key={trigger}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            opacity: 0,
            scale: 1,
            rotate: p.rotation,
          }}
          transition={{
            duration: p.duration,
            ease: 'easeOut',
            delay: p.delay,
          }}
          className="absolute left-1/2 top-1/2"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: getParticleBorderRadius(p.shape),
          }}
        />
      ))}
    </div>
  )
}

function GlowCard({
  children,
  className = '',
  popular = false,
  disabled = false,
  onClick,
}: Readonly<{
  children: React.ReactNode
  className?: string
  popular?: boolean
  disabled?: boolean
  onClick?: () => void
}>) {
  const { mouseX, mouseY, handleMouseMove, handleMouseLeave } = useCardSpotlight()

  return (
    <div
      onMouseMove={disabled ? undefined : handleMouseMove}
      onMouseLeave={disabled ? undefined : handleMouseLeave}
      onClick={disabled ? undefined : onClick}
      className={`group relative rounded-2xl border overflow-hidden transition-[transform,border-color,box-shadow,background-color] duration-200 ease-out ${
        disabled
          ? 'border-emerald-500/40 bg-emerald-500/[0.05] dark:bg-[#091815] cursor-default'
          : popular
            ? 'border-accent-cyan/80 bg-card/98 dark:bg-[#0b1526] shadow-[0_0_24px_rgba(34,211,238,0.16)] ring-1 ring-accent-cyan/30 cursor-pointer hover:-translate-y-0.5'
            : 'border-border/80 bg-card/95 dark:bg-[#0b1120] hover:border-accent-cyan/45 hover:bg-card dark:hover:bg-[#0d1527] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-cyan/5 cursor-pointer'
      } ${className}`}
    >
      {popular && (
        <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-accent-cyan to-transparent pointer-events-none" />
      )}
      {!disabled && (
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100 z-0"
          style={{
            background: useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, ${popular ? 'rgba(34,211,238, 0.1)' : 'rgba(34,211,238, 0.06)'}, transparent 75%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}

function PlanCard({
  plan,
  currency,
  onSelect,
  index,
}: Readonly<{
  plan: PlanData
  currency: 'ARS' | 'USD'
  onSelect: () => void
  index: number
}>) {
  const { t } = useTranslation()
  const isLinux = plan.id === 'plan-linux'
  const { mouseX, mouseY, handleMouseMove, handleMouseLeave } = useCardSpotlight()
  const cardSurfaceRef = React.useRef<HTMLDivElement>(null)
  const Icon = plan.icon

  const onPointerMoveCard = (e: React.MouseEvent<HTMLDivElement>) => {
    handleMouseMove(e)
    if (isLinux && cardSurfaceRef.current) {
      const rect = cardSurfaceRef.current.getBoundingClientRect()
      cardSurfaceRef.current.style.setProperty('--lx', `${(e.clientX - rect.left).toFixed(1)}px`)
      cardSurfaceRef.current.style.setProperty('--ly', `${(e.clientY - rect.top).toFixed(1)}px`)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.58,
        delay: index * 0.07,
        ease: MOTION.ease.out,
      }}
      className="relative flex flex-col pt-3.5"
    >
      {/* Badge exterior (sin recorte de overflow-hidden) */}
      {plan.popular && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 px-4 py-1 btn-soft-violet bg-card/95 backdrop-blur-md border border-violet-soft rounded-full text-[11px] font-bold text-accent-violet uppercase tracking-[0.12em] shadow-sm whitespace-nowrap pointer-events-none">
          {t('cotizador.mas_elegido')}
        </div>
      )}

      {isLinux && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#061412] border border-emerald-400/50 text-[10px] font-mono font-bold text-emerald-300 uppercase tracking-[0.14em] shadow-[0_0_18px_rgba(16,185,129,0.35)] whitespace-nowrap pointer-events-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span>KERNEL LINUX · OFFLINE-FIRST</span>
        </div>
      )}

      <div
        ref={cardSurfaceRef}
        onMouseMove={onPointerMoveCard}
        onMouseLeave={handleMouseLeave}
        className={`group relative flex-1 rounded-[2rem] overflow-hidden p-7 sm:p-8 flex flex-col hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-200 ease-out ${
          isLinux
            ? 'fx-linux-card text-slate-100'
            : plan.popular
              ? 'bg-card dark:bg-[#0b1120] border border-accent-magenta/45 shadow-xl shadow-accent-magenta/10 hover:shadow-accent-magenta/20 hover:border-accent-magenta/70'
              : 'bg-card dark:bg-[#0b1120] border border-border hover:border-accent-cyan/45 hover:shadow-lg hover:shadow-accent-cyan/10'
        }`}
      >
        {/* Efectos exclusivos de la card Linux */}
        {isLinux && (
          <>
            <div className="fx-linux-grid-reveal" aria-hidden="true" />
            <div className="fx-linux-scanline" aria-hidden="true" />
            <motion.div
              className="pointer-events-none absolute -inset-px rounded-[2rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0"
              style={{
                background: useMotionTemplate`radial-gradient(460px circle at ${mouseX}px ${mouseY}px, rgba(16,185,129,0.16), rgba(34,211,238,0.06) 45%, transparent 78%)`,
              }}
            />
          </>
        )}

        {!isLinux && (
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-[2rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0"
            style={{
              background: useMotionTemplate`radial-gradient(480px circle at ${mouseX}px ${mouseY}px, ${plan.popular ? 'rgba(236,72,153,0.08)' : 'rgba(34,211,238,0.07)'}, transparent 75%)`,
            }}
          />
        )}

        {plan.popular && (
          <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-accent-magenta to-transparent z-10 pointer-events-none" />
        )}

        <div className="relative z-10 flex-1 flex flex-col">
          {/* Cabecera alineada verticalmente en las 3 columnas */}
          <div className="mb-5 flex flex-col lg:min-h-[206px]">
            <div className="flex items-center justify-between gap-3 mb-4">
              {isLinux ? (
                <div className="w-13 h-13 rounded-xl bg-[#06131c] border border-emerald-400/40 flex items-center justify-center relative shadow-[0_0_24px_rgba(16,185,129,0.28),inset_0_1px_0_rgba(167,243,208,0.2)]">
                  <Icon className="w-6 h-6 text-emerald-300" />
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]"
                  />
                </div>
              ) : (
                <div className="w-13 h-13 rounded-xl bg-cyan-600 dark:bg-transparent dark:bg-linear-to-br dark:from-accent-cyan/20 dark:to-accent-magenta/20 flex items-center justify-center relative overflow-hidden shadow-sm">
                  <Icon className="w-6 h-6 text-white relative z-10" />
                </div>
              )}

              {isLinux ? (
                <span className="font-mono text-[10px] tracking-[0.06em] text-emerald-300/90 bg-emerald-950/70 border border-emerald-500/30 rounded-md px-2.5 py-1 inline-flex items-center">
                  root@pos-node:~#
                  <span className="fx-linux-cursor" aria-hidden="true" />
                </span>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/75 px-2.5 py-1 rounded-md border border-border/70 bg-muted/40">
                  {plan.popular ? 'E-COMMERCE' : 'WEB LANDING'}
                </span>
              )}
            </div>

            <h3
              className={`text-2xl font-montserrat font-black mb-2 leading-tight tracking-tight ${
                isLinux ? 'text-white' : 'text-foreground'
              }`}
            >
              {plan.name}
            </h3>
            <p
              className={`text-sm leading-relaxed ${
                isLinux ? 'text-slate-300/90' : 'text-muted-foreground'
              }`}
            >
              {plan.description}
            </p>
          </div>

          {/* Caja de precio alineada */}
          <div
            className={`mb-6 p-5 rounded-2xl border relative overflow-hidden ${
              isLinux
                ? 'bg-[#060c14]/90 border-emerald-500/25 shadow-[inset_0_1px_0_rgba(167,243,208,0.1)]'
                : 'bg-muted/75 border-border'
            }`}
          >
            {!isLinux && (
              <div className="absolute inset-0 bg-linear-to-br from-accent-cyan/4 to-transparent pointer-events-none" />
            )}
            {isLinux && (
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.14),transparent_65%)] pointer-events-none" />
            )}
            <div className="relative z-10">
              <div
                className={`mb-3.5 pb-3.5 border-b ${
                  isLinux ? 'border-emerald-500/20' : 'border-border/60'
                }`}
              >
                <p
                  className={`text-[10px] uppercase tracking-[0.16em] font-bold mb-1 ${
                    isLinux ? 'text-emerald-300/80 font-mono' : 'text-muted-foreground'
                  }`}
                >
                  {t('cotizador.desarrollo_unico')}
                </p>
                <p
                  className={`text-3xl font-montserrat font-black tabular-nums tracking-tight ${
                    isLinux ? 'text-white' : 'text-foreground'
                  }`}
                >
                  {plan.setup[currency]}
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p
                    className={`text-[9.5px] uppercase tracking-[0.1em] font-bold whitespace-nowrap ${
                      isLinux ? 'text-slate-400 font-mono' : 'text-muted-foreground'
                    }`}
                  >
                    {t('cotizador.mantenimiento_mes')}
                  </p>
                  <span
                    className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border whitespace-nowrap ${
                      isLinux
                        ? 'bg-emerald-400/15 text-emerald-300 border-emerald-400/40'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                    }`}
                  >
                    {t('cotizador.monthly_opcional_badge')}
                  </span>
                </div>
                <div className="flex items-end justify-end">
                  <p
                    className={`text-xl font-montserrat font-bold tabular-nums ${
                      isLinux ? 'text-emerald-300' : 'text-accent-cyan'
                    }`}
                  >
                    {plan.monthly[currency]}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Lista de prestaciones */}
          {isLinux ? (
            <ul className="space-y-2.5 mb-8 flex-1">
              {plan.features.map((feat, i) => (
                <li
                  key={`${plan.id}-${feat}`}
                  className="fx-linux-option rounded-xl px-3.5 py-2.5 flex items-start gap-3"
                >
                  <span className="fx-linux-option-index font-mono text-[10px] font-bold text-emerald-400/80 pt-0.5 tabular-nums shrink-0 transition-colors">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13px] text-slate-200/95 leading-snug flex-1">{feat}</span>
                  <span className="fx-linux-option-check shrink-0 w-4.5 h-4.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 flex items-center justify-center mt-0.5 transition-[border-color,background-color,box-shadow] duration-200">
                    <Check className="w-2.5 h-2.5 text-emerald-300" strokeWidth={2.75} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <ExeFeatureList
              tone={plan.popular ? 'magenta' : 'cyan'}
              className="mb-8 flex-1"
              items={plan.features.map((feat) => ({
                key: `${plan.id}-${feat}`,
                label: feat,
                included: true,
              }))}
            />
          )}

          {/* CTA de cada tarjeta */}
          {isLinux ? (
            <button
              type="button"
              onClick={onSelect}
              className="fx-linux-cta w-full py-3.5 px-5 rounded-xl font-mono text-xs font-extrabold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="relative z-10">{t('cotizador.elegir_plan')}</span>
              <ArrowRight className="w-4 h-4 relative z-10 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSelect}
              className={`w-full py-3.5 px-5 rounded-xl text-center text-sm font-bold transition-[background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.985] relative overflow-hidden cursor-pointer ${
                plan.popular
                  ? 'btn-gradient-cta text-foreground shadow-lg shadow-accent-cyan/20 hover:shadow-xl hover:shadow-accent-magenta/20'
                  : 'border border-border bg-card/60 text-foreground hover:border-accent-cyan/45 hover:bg-card/90'
              }`}
            >
              <span className="relative z-10">{t('cotizador.elegir_plan')}</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default function QuoteBuilder() {
  const { t } = useTranslation()
  const router = useRouter()
  const navigate = (path: string) => router.push(path)
  const plans = useMemo(() => getPlans(t as unknown as (k: string) => string), [t])
  const [mode, setMode] = useState<'plans' | 'custom'>('plans')
  const [step, setStep] = useState(0)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS')
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [selectedFeatures, setSelectedFeatures] = useState<Set<string>>(new Set())
  const [designTier, setDesignTier] = useState<string>('template')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [sending, setSending] = useState(false)
  const [confettiTrigger, setConfettiTrigger] = useState(0)
  const [planConfetti, setPlanConfetti] = useState(0)
  // guardrail-ok(useEffect): persist quote draft / derived UI sync

  // guardrail-ok(useEffect): persist quote draft / derived UI sync
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const currParam = params.get('currency')
    if (currParam === 'USD' || currParam === 'ARS') {
      setCurrency(currParam)
    }
    const typeParam = params.get('type')
    const planParam = params.get('plan')
    if (typeParam && PROJECT_TYPES.some((pt) => pt.id === typeParam)) {
      setSelectedType(typeParam)
      setSelectedFeatures(new Set())
      setMode('custom')
      setStep(1)
    } else if (
      planParam &&
      ['landing', 'ecommerce', 'linux', 'plan-landing', 'plan-ecommerce', 'plan-linux'].includes(
        planParam
      )
    ) {
      const plan = planParam.replace('plan-', '')
      setSelectedPlan(`plan-${plan}`)
      setSelectedType(plan === 'linux' ? 'linux-pos' : plan)
      setSelectedFeatures(new Set())
      setDesignTier('template')
      setMode('custom')
      setStep(3)
    }
  }, [])

  const includedAddons = useMemo(
    () => new Set(getIncludedAddonsForProject(selectedType)),
    [selectedType]
  )

  const handleSelectType = (typeId: string) => {
    setSelectedType(typeId)
    const included = new Set(getIncludedAddonsForProject(typeId))
    setSelectedFeatures((prev) => {
      const next = new Set<string>()
      for (const id of prev) {
        if (!included.has(id) && isAddonApplicableToProject(id, typeId)) {
          next.add(id)
        }
      }
      return next
    })
  }

  const toggleFeature = (id: string) => {
    if (includedAddons.has(id)) return
    setSelectedFeatures((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const total = useMemo(() => {
    if (!selectedType) return 0n
    return calculateQuoteTotalCents(selectedType, selectedFeatures, designTier, currency)
  }, [selectedType, selectedFeatures, designTier, currency])

  const selectedTypeData = PROJECT_TYPES.find((t) => t.id === selectedType)

  const applicableFeatures = useMemo(
    () => FEATURES.filter((feat) => isAddonApplicableToProject(feat.id, selectedType)),
    [selectedType]
  )

  const extraSelectedFeatures = useMemo(
    () =>
      FEATURES.filter(
        (f) =>
          selectedFeatures.has(f.id) &&
          !includedAddons.has(f.id) &&
          isAddonApplicableToProject(f.id, selectedType)
      ),
    [selectedFeatures, includedAddons, selectedType]
  )

  const buildWhatsAppMessage = () => {
    const typeName = selectedTypeData
      ? t('cotizador.tipo_' + selectedTypeData.id, selectedTypeData.label)
      : ''
    const featureNames = extraSelectedFeatures.map(
      (f) => ti(t, 'cotizador.feat_' + f.id) + (f.hasAsterisk ? ' (*)' : '')
    )
    const designObj = DESIGN_TIERS.find((d) => d.id === designTier)
    const designName = designObj ? t('cotizador.design_' + designObj.id, designObj.label) : ''
    let msg = `¡Hola ExeSistemasWEB! Quiero solicitar una cotización:%0A%0A`
    msg += `*Proyecto:* ${typeName}%0A`
    msg += `*Diseño:* ${designName}%0A`
    if (featureNames.length) msg += `*Funcionalidades:* ${featureNames.join(', ')}%0A`
    msg += `*Presupuesto estimado:* ${formatQuoteMoney(total, currency)}%0A`
    if (name) msg += `%0A*Nombre:* ${name}%0A`
    if (phone) msg += `*Teléfono/WhatsApp:* ${phone}%0A`
    if (email) msg += `*Email:* ${email}%0A`
    if (company) msg += `*Empresa:* ${company}%0A`
    msg += `%0A_(Presupuesto base orientativo sujeto a diagnóstico técnico previo)_`
    return msg
  }

  const handleSendQuote = async () => {
    setSending(true)
    const typeName = selectedTypeData
      ? t('cotizador.tipo_' + selectedTypeData.id, selectedTypeData.label)
      : 'Sistema Web a Medida'
    const designObj = DESIGN_TIERS.find((d) => d.id === designTier)
    const designName = designObj ? t('cotizador.design_' + designObj.id, designObj.label) : ''
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || 'Sin nombre',
          email: email || 'Sin email',
          phone: phone.trim() || undefined,
          isDiagnostic: true,
          projectType: typeName,
          total: formatQuoteMoney(total, currency),
          message: `Cotización / Diagnóstico IA:\nProyecto: ${typeName}\nDiseño: ${designName}\nFuncionalidades: ${extraSelectedFeatures
            .map((f) => t('cotizador.feat_' + f.id, f.label) + (f.hasAsterisk ? ' (*)' : ''))
            .join(
              ', '
            )}\nPresupuesto: ${formatQuoteMoney(total, currency)}\nEmpresa: ${company || '-'}\nNota: Presupuesto orientativo sujeto a diagnóstico técnico previo.`,
        }),
      })
      toast.success('Cotización enviada con éxito', {
        description: 'Te respondo en menos de 24 horas.',
      })
    } catch {
      toast.error('Error al enviar', {
        description: 'Probá enviando por WhatsApp directo.',
      })
    }
    setSending(false)
    setTimeout(() => navigate('/'), 1200)
  }

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId)
    setPlanConfetti((c) => c + 1)
    setSelectedType(
      planId === 'plan-landing' ? 'landing' : planId === 'plan-linux' ? 'linux-pos' : 'ecommerce'
    )
    setSelectedFeatures(new Set())
    setDesignTier('template')
    setTimeout(() => {
      setMode('custom')
      setStep(3)
    }, 600)
  }

  const goToCustom = () => {
    setMode('custom')
    setStep(0)
    setConfettiTrigger((c) => c + 1)
  }

  const changeStep = (newStep: number) => {
    setStep(newStep)
    setConfettiTrigger((c) => c + 1)
  }

  const stepLabels = [
    t('cotizador.paso_1'),
    t('cotizador.paso_2'),
    t('cotizador.paso_3'),
    t('cotizador.paso_4'),
  ]

  return (
    <div className="min-h-screen bg-transparent text-primary-text relative overflow-hidden">
      <SiteHeader />

      {/* Versión móvil pragmática (< 768px) */}
      <div className="block md:hidden">
        <MobileQuoteView />
      </div>

      {/* Versión escritorio completa (>= 768px) */}
      <div className="hidden md:block">
        <Quote3DCanvas />

        <div className="relative z-10 max-w-6xl mx-auto px-4 pt-36 pb-24">
          {mode === 'plans' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="text-center mb-12">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan text-xs font-bold uppercase tracking-wider mb-6">
                    <Sparkles className="w-3.5 h-3.5" />
                    {t('cotizador.planes_tag')}
                  </div>
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-4xl md:text-6xl font-montserrat font-black text-foreground tracking-tight mb-6"
                >
                  {t('cotizador.modelo_hibrido')}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-muted-foreground max-w-2xl mx-auto text-lg"
                >
                  {t('cotizador.modelo_hibrido_desc')}
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center mb-10"
              >
                <div className="inline-flex items-center gap-2 bg-muted/80 border border-border rounded-2xl p-1.5">
                  <button
                    onClick={() => setCurrency('ARS')}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-2 ${
                      currency === 'ARS'
                        ? 'bg-linear-to-r from-accent-cyan to-accent-cyan/80 text-black shadow-lg shadow-accent-cyan/25 bg-size-[200%_200%] animate-gradient-shift'
                        : 'text-foreground/60 hover:text-foreground'
                    }`}
                  >
                    <Coins size={14} />
                    ARS ($)
                  </button>
                  <button
                    onClick={() => setCurrency('USD')}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center gap-2 ${
                      currency === 'USD'
                        ? 'bg-linear-to-r from-accent-magenta to-accent-magenta/80 text-white shadow-lg shadow-accent-magenta/25 bg-size-[200%_200%] animate-gradient-shift'
                        : 'text-foreground/60 hover:text-foreground'
                    }`}
                  >
                    <Coins size={14} />
                    USD (EE. UU. / Europa)
                  </button>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-10">
                {plans.map((plan, i) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    currency={currency}
                    index={i}
                    onSelect={() => handlePlanSelect(plan.id)}
                  />
                ))}
              </div>

              {/* Cartel Aclaratorio de Mantenimiento Opcional */}
              <div className="text-center max-w-2xl mx-auto mb-10">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs md:text-sm font-semibold shadow-lg shadow-emerald-500/5">
                  <Check className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  <span>{t('cotizador.opcional_nota')}</span>
                </div>
              </div>

              <ConfettiBurst trigger={planConfetti} intensity={20} />

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-center"
              >
                <div className="relative mb-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-4 bg-background text-muted-foreground text-sm">
                      {t('cotizador.o')}
                    </span>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={goToCustom}
                  className="relative overflow-hidden inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-linear-to-r from-accent-cyan/20 via-accent-cyan/15 to-accent-magenta/20 border border-accent-cyan/30 text-foreground font-bold transition-all bg-size-[200%_200%] animate-gradient-shift hover:from-accent-cyan/30 hover:to-accent-magenta/30 hover:shadow-lg hover:shadow-accent-cyan/10"
                >
                  <span className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_4s_ease-in-out_infinite]" />
                  <Star className="w-5 h-5 text-accent-cyan relative z-10" />
                  <span className="relative z-10">{t('cotizador.arma_proyecto_medida')}</span>
                  <ArrowRight className="w-4 h-4 relative z-10" />
                </motion.button>
              </motion.div>
            </motion.div>
          )}

          {mode === 'custom' && (
            <>
              <div className="flex items-center gap-2 mb-12 justify-center">
                {stepLabels.map((label, i) => (
                  <div key={label} className="flex items-center gap-2">
                    <motion.div
                      animate={
                        i === step
                          ? {
                              scale: [1, 1.18, 1],
                              boxShadow: [
                                '0 0 20px rgba(34,211,238,0.3)',
                                '0 0 40px rgba(236,72,153,0.4)',
                                '0 0 20px rgba(34,211,238,0.3)',
                              ],
                              transition: { repeat: Infinity, duration: 2 },
                            }
                          : {}
                      }
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        i <= step
                          ? 'btn-soft-violet text-accent-violet'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {i + 1}
                    </motion.div>
                    <span
                      className={`text-xs font-semibold hidden sm:block ${i <= step ? 'text-foreground' : 'text-muted-foreground'}`}
                    >
                      {label}
                    </span>
                    {i < 3 && <ChevronRight className="w-4 h-4 text-muted-foreground/40" />}
                  </div>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <ConfettiBurst key={`step-${step}`} trigger={confettiTrigger} intensity={16} />

                {step === 0 && (
                  <motion.div
                    key="step0"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: MOTION.ease.out }}
                  >
                    <div className="text-center mb-10">
                      <Sparkles className="w-8 h-8 text-accent-cyan mx-auto mb-4" />
                      <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight text-foreground mb-3">
                        {t('cotizador.que_necesitas')}
                      </h1>
                      <p className="text-muted-foreground">{t('cotizador.que_necesitas_desc')}</p>
                    </div>
                    <div className="space-y-8">
                      {PROJECT_CATEGORY_META.map((cat) => {
                        const groupItems = PROJECT_TYPES.filter((pt) => pt.category === cat.id)
                        return (
                          <div key={cat.id} className="space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 px-1">
                              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-accent-cyan">
                                {cat.title}
                              </h2>
                              <p className="text-xs text-muted-foreground">{cat.subtitle}</p>
                            </div>
                            <div
                              className={`grid grid-cols-1 gap-4 ${
                                groupItems.length === 2
                                  ? 'sm:grid-cols-2'
                                  : 'sm:grid-cols-2 lg:grid-cols-4'
                              }`}
                            >
                              {groupItems.map((pt) => {
                                const Icon = pt.icon
                                const isSelected = selectedType === pt.id
                                return (
                                  <GlowCard
                                    key={pt.id}
                                    onClick={() => handleSelectType(pt.id)}
                                    popular={isSelected}
                                  >
                                    <div
                                      className={`p-6 flex flex-col h-full ${isSelected ? 'bg-accent-cyan/5' : ''}`}
                                    >
                                      <div
                                        className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                                          isSelected
                                            ? 'bg-accent-cyan/20 text-accent-cyan'
                                            : 'bg-muted text-muted-foreground'
                                        }`}
                                      >
                                        <Icon className="w-5 h-5" />
                                      </div>
                                      <h3 className="text-base font-bold text-foreground mb-1 leading-snug">
                                        {t('cotizador.tipo_' + pt.id, pt.label)}
                                      </h3>
                                      <p className="text-xs text-muted-foreground mb-4 flex-1 leading-relaxed">
                                        {t('cotizador.tipo_' + pt.id + '_desc', pt.description)}
                                      </p>
                                      <p className="text-lg font-black font-montserrat text-accent-cyan tabular-nums">
                                        {pt.id === 'webapp'
                                          ? `${currency === 'ARS' ? 'Desde ' : 'From '}${formatQuoteMoney(getProjectPriceCents(pt.id, currency), currency)}`
                                          : formatQuoteMoney(
                                              getProjectPriceCents(pt.id, currency),
                                              currency
                                            )}
                                      </p>
                                    </div>
                                  </GlowCard>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex justify-center mt-10">
                      <HudButton
                        disabled={!selectedType}
                        onClick={() => changeStep(1)}
                        label={t('cotizador.siguiente')}
                        icon={<ArrowRight className="w-4 h-4" />}
                        iconPosition="right"
                        size="lg"
                      />
                    </div>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: MOTION.ease.out }}
                  >
                    <div className="text-center mb-10">
                      <h2 className="text-3xl md:text-4xl font-display font-bold leading-tight text-foreground mb-3">
                        {t('cotizador.funcionalidades')}
                      </h2>
                      <p className="text-muted-foreground">{t('cotizador.funcionalidades_desc')}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
                      {applicableFeatures.map((feat) => {
                        const isIncludedInPlan = includedAddons.has(feat.id)
                        const isSelected = isIncludedInPlan || selectedFeatures.has(feat.id)
                        return (
                          <GlowCard
                            key={feat.id}
                            onClick={() => toggleFeature(feat.id)}
                            popular={!isIncludedInPlan && isSelected}
                            disabled={isIncludedInPlan}
                          >
                            <div
                              className={`flex flex-col justify-between p-4 h-full transition-colors ${
                                !isIncludedInPlan && isSelected ? 'bg-accent-cyan/5' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3 min-w-0">
                                  <div
                                    className={`w-5 h-5 rounded-md border-2 shrink-0 mt-0.5 flex items-center justify-center transition-colors ${
                                      isIncludedInPlan
                                        ? 'border-emerald-500 bg-emerald-500'
                                        : isSelected
                                          ? 'border-accent-cyan bg-accent-cyan'
                                          : 'border-border'
                                    }`}
                                  >
                                    {isSelected && (
                                      <Check
                                        className={`w-3.5 h-3.5 ${isIncludedInPlan ? 'text-white' : 'text-slate-900'}`}
                                      />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <span className="text-sm font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                                      {ti(t, 'cotizador.feat_' + feat.id)}
                                      {feat.hasAsterisk && !isIncludedInPlan && (
                                        <span
                                          className="text-accent-magenta font-bold text-sm leading-none"
                                          title="Requiere evaluación o servicios de terceros"
                                        >
                                          *
                                        </span>
                                      )}
                                    </span>
                                    <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                                      {t('cotizador.feat_' + feat.id + '_desc', feat.description)}
                                    </p>
                                  </div>
                                </div>
                                {isIncludedInPlan ? (
                                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 shrink-0 whitespace-nowrap ml-2">
                                    INCLUIDO EN EL PLAN
                                  </span>
                                ) : (
                                  <span className="text-sm font-bold text-accent-cyan shrink-0 whitespace-nowrap ml-2 tabular-nums">
                                    +{' '}
                                    {formatQuoteMoney(
                                      getAddonPriceCents(feat.id, currency),
                                      currency
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </GlowCard>
                        )
                      })}
                    </div>

                    {/* Banner de Transparencia y Respaldo Mutuo */}
                    <div className="mb-10 p-4 rounded-2xl bg-muted/40 border border-border/80 flex items-start gap-3.5 shadow-sm">
                      <div className="w-8 h-8 rounded-xl bg-cyan-600 dark:bg-accent-cyan/10 border border-cyan-700/20 dark:border-accent-cyan/30 flex items-center justify-center shrink-0 mt-0.5 text-white">
                        <ShieldCheck className="w-4 h-4 text-white" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-accent-cyan flex items-center gap-2">
                          <span>{t('cotizador.clarificacion_titulo')}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan font-semibold lowercase">
                            acuerdo previo
                          </span>
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {t('cotizador.clarificacion_desc')}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <HudButton
                        variant="secondary"
                        size="sm"
                        onClick={() => changeStep(0)}
                        label={t('cotizador.atras')}
                        icon={<ArrowLeft className="w-4 h-4" />}
                        iconPosition="left"
                      />
                      <HudButton
                        variant="primary"
                        size="md"
                        onClick={() => changeStep(2)}
                        label={t('cotizador.siguiente')}
                        icon={<ArrowRight className="w-4 h-4" />}
                        iconPosition="right"
                      />
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: MOTION.ease.out }}
                  >
                    <div className="text-center mb-10">
                      <h2 className="text-3xl md:text-4xl font-display font-bold leading-tight text-foreground mb-3">
                        {t('cotizador.diseno')}
                      </h2>
                      <p className="text-muted-foreground">{t('cotizador.diseno_desc')}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                      {DESIGN_TIERS.map((d) => {
                        const isSelected = designTier === d.id
                        return (
                          <GlowCard
                            key={d.id}
                            onClick={() => setDesignTier(d.id)}
                            popular={isSelected}
                          >
                            <div className={`p-6 ${isSelected ? 'bg-accent-cyan/5' : ''}`}>
                              <h3 className="text-lg font-bold text-foreground mb-2">
                                {t('cotizador.design_' + d.id, d.label)}
                              </h3>
                              <p className="text-sm text-muted-foreground mb-4">
                                {t('cotizador.design_' + d.id + '_desc', d.description)}
                              </p>
                              <p className="text-xl font-black font-montserrat text-accent-cyan">
                                {d.id === 'template'
                                  ? t('cotizador.incluido')
                                  : formatQuoteMoney(getDesignPriceCents(d.id, currency), currency)}
                              </p>
                            </div>
                          </GlowCard>
                        )
                      })}
                    </div>
                    <div className="flex justify-between items-center">
                      <HudButton
                        variant="secondary"
                        size="sm"
                        onClick={() => changeStep(1)}
                        label={t('cotizador.atras')}
                        icon={<ArrowLeft className="w-4 h-4" />}
                        iconPosition="left"
                      />
                      <HudButton
                        variant="primary"
                        size="md"
                        onClick={() => changeStep(3)}
                        label={t('cotizador.ver_cotizacion')}
                        icon={<ArrowRight className="w-4 h-4" />}
                        iconPosition="right"
                      />
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: MOTION.ease.out }}
                  >
                    <div className="text-center mb-10">
                      <h2 className="text-3xl md:text-4xl font-display font-bold leading-tight text-foreground mb-3">
                        {t('cotizador.tu_cotizacion')}
                      </h2>
                      <p className="text-muted-foreground">{t('cotizador.completa_datos')}</p>
                    </div>

                    {selectedPlan && (
                      <div className="max-w-lg mx-auto mb-8 p-4 rounded-2xl fx-hairline fx-inner-highlight bg-card/80 dark:bg-[#0a101d]/80 backdrop-blur-xl text-center">
                        <p className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-accent-cyan mb-1">
                          {t('cotizador.plan_seleccionado')}
                        </p>
                        <p className="text-lg font-black text-foreground">
                          {plans.find((p) => p.id === selectedPlan)?.name}
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                      <div className="lg:col-span-3 space-y-4">
                        <div className="relative overflow-hidden rounded-2xl border border-border/80 fx-hairline fx-inner-highlight bg-card/85 dark:bg-[#0a101d]/85 backdrop-blur-xl p-6 sm:p-7 shadow-[0_18px_44px_-24px_rgba(15,23,42,0.18)]">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-accent-cyan/65 to-transparent"
                          />
                          <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-border/70">
                            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-muted-foreground">
                              {t('cotizador.resumen')}
                            </h3>
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent-cyan/90 font-semibold">
                              ESTIMACIÓN EN VIVO
                            </span>
                          </div>
                          <div className="space-y-3.5">
                            <div className="flex items-baseline gap-2">
                              <span className="text-sm text-muted-foreground shrink-0">
                                {t('cotizador.proyecto')}
                              </span>
                              <span
                                aria-hidden="true"
                                className="flex-1 mx-2 border-b border-dotted border-slate-400/35 dark:border-white/15"
                              />
                              <span className="text-sm font-bold text-foreground text-right">
                                {selectedTypeData
                                  ? ti(t, 'cotizador.tipo_' + selectedTypeData.id)
                                  : ''}
                              </span>
                            </div>
                            <div className="flex items-baseline gap-2">
                              <span className="text-sm text-muted-foreground shrink-0">
                                {t('cotizador.diseno_label')}
                              </span>
                              <span
                                aria-hidden="true"
                                className="flex-1 mx-2 border-b border-dotted border-slate-400/35 dark:border-white/15"
                              />
                              <span className="text-sm font-bold text-foreground text-right">
                                {ti(t, 'cotizador.design_' + designTier)}
                              </span>
                            </div>
                            {extraSelectedFeatures.map((f) => (
                              <div key={f.id} className="flex items-baseline gap-2">
                                <span className="text-sm text-muted-foreground flex items-center gap-1 shrink-0">
                                  {t('cotizador.feat_' + f.id, f.label)}
                                  {f.hasAsterisk && (
                                    <span className="text-accent-magenta font-bold text-xs">*</span>
                                  )}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="flex-1 mx-2 border-b border-dotted border-slate-400/35 dark:border-white/15"
                                />
                                <span className="text-sm font-bold text-accent-cyan tabular-nums shrink-0">
                                  + {formatQuoteMoney(getAddonPriceCents(f.id, currency), currency)}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div
                            aria-hidden="true"
                            className="my-6 h-px bg-linear-to-r from-transparent via-border to-transparent"
                          />
                          <div className="flex justify-between items-baseline gap-4">
                            <span className="text-lg font-black text-foreground tracking-tight">
                              {t('cotizador.total_estimado')}
                            </span>
                            <span className="text-3xl sm:text-[2rem] font-black font-montserrat text-foreground tabular-nums tracking-tight">
                              {formatQuoteMoney(total, currency)}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            {t('cotizador.nota_estimado')}
                          </p>

                          <div className="mt-5 p-3.5 pl-4 rounded-xl bg-accent-magenta/[0.055] border border-accent-magenta/22 border-l-2 border-l-accent-magenta/70 text-xs text-muted-foreground flex items-start gap-2.5">
                            <Info className="w-4 h-4 shrink-0 text-accent-magenta mt-0.5" />
                            <span className="leading-relaxed">
                              {t('cotizador.resumen_aviso_legal')}
                            </span>
                          </div>

                          <div className="mt-3 p-3.5 pl-4 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/22 border-l-2 border-l-emerald-500/75 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2.5">
                            <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{t('cotizador.opcional_nota')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-2">
                        <div className="relative overflow-hidden rounded-2xl border border-border/80 fx-hairline fx-inner-highlight bg-card/85 dark:bg-[#0a101d]/85 backdrop-blur-xl p-6 sm:p-7 shadow-[0_18px_44px_-24px_rgba(15,23,42,0.18)]">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-emerald-500/65 to-transparent"
                          />
                          <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-border/70">
                            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-muted-foreground">
                              {t('cotizador.tus_datos')}
                            </h3>
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              DIRECTO
                            </span>
                          </div>
                          <div className="space-y-3.5">
                            <div>
                              <input
                                type="text"
                                name="name"
                                autoComplete="name"
                                aria-label={t('cotizador.placeholder_nombre')}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder={t('cotizador.placeholder_nombre')}
                                className="w-full rounded-xl border border-border/90 bg-background/80 dark:bg-white/[0.04] px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/75 outline-none transition-[border-color,box-shadow,background-color] duration-200 focus:border-accent-cyan/70 focus:ring-4 focus:ring-accent-cyan/10 focus:bg-background dark:focus:bg-white/[0.07]"
                              />
                            </div>
                            <div>
                              <input
                                type="tel"
                                name="phone"
                                autoComplete="tel"
                                aria-label={t('cotizador.placeholder_telefono')}
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder={t('cotizador.placeholder_telefono')}
                                className="w-full rounded-xl border border-emerald-500/35 bg-background/80 dark:bg-white/[0.04] px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/75 outline-none transition-[border-color,box-shadow,background-color] duration-200 focus:border-emerald-500/80 focus:ring-4 focus:ring-emerald-500/12 focus:bg-background dark:focus:bg-white/[0.07]"
                              />
                            </div>
                            <div>
                              <input
                                type="email"
                                name="email"
                                autoComplete="email"
                                spellCheck={false}
                                aria-label={t('cotizador.placeholder_email')}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={t('cotizador.placeholder_email')}
                                className="w-full rounded-xl border border-border/90 bg-background/80 dark:bg-white/[0.04] px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/75 outline-none transition-[border-color,box-shadow,background-color] duration-200 focus:border-accent-cyan/70 focus:ring-4 focus:ring-accent-cyan/10 focus:bg-background dark:focus:bg-white/[0.07]"
                              />
                            </div>
                            <div>
                              <input
                                type="text"
                                name="company"
                                autoComplete="organization"
                                aria-label={t('cotizador.placeholder_empresa')}
                                value={company}
                                onChange={(e) => setCompany(e.target.value)}
                                placeholder={t('cotizador.placeholder_empresa')}
                                className="w-full rounded-xl border border-border/90 bg-background/80 dark:bg-white/[0.04] px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/75 outline-none transition-[border-color,box-shadow,background-color] duration-200 focus:border-accent-cyan/70 focus:ring-4 focus:ring-accent-cyan/10 focus:bg-background dark:focus:bg-white/[0.07]"
                              />
                            </div>

                            <HudButton
                              onClick={handleSendQuote}
                              disabled={sending || !name || !email}
                              variant="primary"
                              size="lg"
                              className="w-full justify-center"
                              label={
                                sending ? t('cotizador.enviando') : t('cotizador.enviar_cotizacion')
                              }
                              icon={
                                sending ? (
                                  <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                ) : (
                                  <Send className="w-4 h-4" />
                                )
                              }
                              iconPosition="right"
                            />

                            {!sending && (!name || !email) && (
                              <p
                                role="status"
                                aria-live="polite"
                                className="text-[11px] text-muted-foreground text-center leading-snug"
                              >
                                Completá Nombre y Email para habilitar el envío directo, o
                                escribinos ya por WhatsApp.
                              </p>
                            )}

                            <a
                              href={`https://wa.me/${WHAATSAPP_NUMBER}?text=${buildWhatsAppMessage()}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="fx-wa-quote-btn"
                            >
                              <span className="fx-wa-beacon" aria-hidden="true" />
                              <MessageCircle className="fx-wa-icon w-4 h-4 shrink-0" />
                              <span>{t('cotizador.enviar_whatsapp')}</span>
                              <ArrowRight
                                className="fx-wa-arrow w-4 h-4 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-start mt-8">
                      <HudButton
                        variant="secondary"
                        size="sm"
                        onClick={() => changeStep(2)}
                        label={t('cotizador.atras')}
                        icon={<ArrowLeft className="w-4 h-4" />}
                        iconPosition="left"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
