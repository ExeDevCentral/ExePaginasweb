'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarDays,
  Check,
  Coffee,
  ExternalLink,
  Shirt,
  Trophy,
  type LucideIcon,
} from 'lucide-react'
import ProductDemo from './ProductDemo'
import styles from './Products.module.css'

type IndustryId = 'peluqueria' | 'panaderia' | 'indumentaria' | 'canchas'
type DemoType = 'peluqueria' | 'panaderia' | 'ropa' | 'padel'

interface IndustrySolution {
  id: IndustryId
  aliases: readonly string[]
  name: string
  headline: string
  description: string
  icon: LucideIcon
  features: readonly string[]
  quoteType: string
  demoType: DemoType
  previewTitle: string
  previewSteps: readonly {
    label: string
    heading: string
    rows: readonly { name: string; detail: string }[]
    footer: string
  }[]
}

const INDUSTRY_SOLUTIONS: readonly IndustrySolution[] = [
  {
    id: 'peluqueria',
    aliases: [],
    name: 'Peluquerías',
    headline: 'Una agenda que trabaja con vos',
    description: 'Centralizá los turnos, los profesionales y los cobros en un solo lugar.',
    icon: CalendarDays,
    features: [
      'Reservas online por servicio',
      'Recordatorios de turnos',
      'Agenda y caja por profesional',
    ],
    quoteType: 'reservas',
    demoType: 'peluqueria',
    previewTitle: 'Agenda del salón',
    previewSteps: [
      {
        label: 'Agenda',
        heading: 'Turnos del día',
        rows: [
          { name: 'Corte · Sofía', detail: '10:30' },
          { name: 'Color · Martín', detail: '11:15' },
          { name: 'Peinado · Sofía', detail: '12:00' },
        ],
        footer: 'Disponibilidad por profesional',
      },
      {
        label: 'Reserva',
        heading: 'Nuevo turno',
        rows: [
          { name: 'Servicio', detail: 'Corte' },
          { name: 'Profesional', detail: 'Sofía' },
          { name: 'Horario', detail: '10:30' },
        ],
        footer: 'Turno listo para confirmar',
      },
    ],
  },
  {
    id: 'panaderia',
    aliases: ['gastronomia'],
    name: 'Gastronomía',
    headline: 'Del mostrador a la cocina',
    description:
      'Organizá pedidos, producción y caja con una operación pensada para cada servicio.',
    icon: Coffee,
    features: [
      'Comandas y punto de venta',
      'Seguimiento de cocina y producción',
      'Control de insumos y caja',
    ],
    quoteType: 'webapp',
    demoType: 'panaderia',
    previewTitle: 'Gestión gastronómica',
    previewSteps: [
      {
        label: 'Pedidos',
        heading: 'Comandas abiertas',
        rows: [
          { name: 'Mesa 04 · Café', detail: 'En cocina' },
          { name: 'Mostrador · Facturas', detail: 'Listo' },
          { name: 'Mesa 07 · Tostadas', detail: 'Nuevo' },
        ],
        footer: 'Pedidos organizados por estado',
      },
      {
        label: 'Producción',
        heading: 'Producción del día',
        rows: [
          { name: 'Medialunas', detail: '2 tandas' },
          { name: 'Pan masa madre', detail: '1 tanda' },
          { name: 'Facturas', detail: '3 tandas' },
        ],
        footer: 'Seguimiento de cada tanda',
      },
    ],
  },
  {
    id: 'indumentaria',
    aliases: ['ropa'],
    name: 'Indumentaria',
    headline: 'Cada talle, en su lugar',
    description:
      'Conectá tu catálogo, las variantes y el stock para vender desde el local o por internet.',
    icon: Shirt,
    features: [
      'Catálogo por talle y color',
      'Stock sincronizado por variante',
      'Ventas y cobros online',
    ],
    quoteType: 'ecommerce',
    demoType: 'ropa',
    previewTitle: 'Inventario de tienda',
    previewSteps: [
      {
        label: 'Catálogo',
        heading: 'Variantes disponibles',
        rows: [
          { name: 'Campera · Negro', detail: 'M · 8 un.' },
          { name: 'Remera · Crudo', detail: 'S · 12 un.' },
          { name: 'Jean · Azul', detail: 'L · 5 un.' },
        ],
        footer: 'Stock organizado por variante',
      },
      {
        label: 'Venta',
        heading: 'Detalle de venta',
        rows: [
          { name: 'Campera', detail: 'Negro' },
          { name: 'Talle', detail: 'M' },
          { name: 'Cantidad', detail: '1 unidad' },
        ],
        footer: 'Movimiento de stock registrado',
      },
    ],
  },
  {
    id: 'canchas',
    aliases: ['padel'],
    name: 'Canchas',
    headline: 'Reservas claras para todo el club',
    description: 'Administrá horarios, canchas y señas desde una agenda compartida.',
    icon: Trophy,
    features: ['Calendario por cancha', 'Reservas y señas online', 'Control de disponibilidad'],
    quoteType: 'reservas',
    demoType: 'padel',
    previewTitle: 'Agenda del club',
    previewSteps: [
      {
        label: 'Disponibilidad',
        heading: 'Horarios del día',
        rows: [
          { name: 'Cancha 1', detail: '18:00 · Libre' },
          { name: 'Cancha 2', detail: '19:30 · Ocupada' },
          { name: 'Cancha 3', detail: '20:00 · Libre' },
        ],
        footer: 'Agenda por cancha',
      },
      {
        label: 'Reserva',
        heading: 'Detalle de reserva',
        rows: [
          { name: 'Cancha', detail: '1' },
          { name: 'Horario', detail: '18:00' },
          { name: 'Seña', detail: 'Pendiente' },
        ],
        footer: 'Horario seleccionado',
      },
    ],
  },
]

const SOLUTION_ANCHOR_SLUGS: readonly string[] = Array.from(
  new Set([
    'soluciones',
    ...INDUSTRY_SOLUTIONS.flatMap((industry) => [industry.id, ...industry.aliases]),
  ])
)

function findIndustry(hash: string): IndustryId | undefined {
  const key = hash.replace(/^#/, '').toLowerCase()
  return INDUSTRY_SOLUTIONS.find(
    (industry) => industry.id === key || industry.aliases.includes(key)
  )?.id
}

export default function Products() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeId, setActiveId] = useState<IndustryId>('peluqueria')
  const [previewIndex, setPreviewIndex] = useState(0)
  const [isDemoOpen, setIsDemoOpen] = useState(false)

  // guardrail-ok(useEffect): keep the selected industry in sync with browser navigation.
  useEffect(() => {
    const syncHash = () => {
      const match = findIndustry(window.location.hash)
      if (match) {
        setActiveId(match)
        setPreviewIndex(0)
      }
    }
    syncHash()
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [])

  const active = INDUSTRY_SOLUTIONS.find((industry) => industry.id === activeId)!
  const preview = active.previewSteps[previewIndex]!
  const ActiveIcon = active.icon

  function handleIndustryChange(id: IndustryId) {
    if (id === activeId) return
    setActiveId(id)
    setPreviewIndex(0)
    window.history.replaceState(null, '', '#' + id)
  }

  return (
    <section
      ref={sectionRef}
      data-anchor="soluciones"
      className={styles.section}
      aria-label="Soluciones por rubro"
    >
      {SOLUTION_ANCHOR_SLUGS.map((anchorSlug) => (
        <span
          key={anchorSlug}
          data-anchor={anchorSlug}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-px w-px opacity-0"
        />
      ))}
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>
            <span /> Soluciones por rubro
          </p>
          <h1>Software para tu negocio</h1>
          <p>Elegí tu rubro y explorá cómo puede funcionar tu operación.</p>
        </header>

        <nav className={styles.selector} aria-label="Elegir rubro">
          {INDUSTRY_SOLUTIONS.map((industry, index) => {
            const Icon = industry.icon
            return (
              <button
                key={industry.id}
                type="button"
                aria-pressed={activeId === industry.id}
                className={styles.industryButton}
                onClick={() => handleIndustryChange(industry.id)}
              >
                <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                <span>{industry.name}</span>
                <span className={styles.index} aria-hidden="true">
                  0{index + 1}
                </span>
              </button>
            )
          })}
        </nav>

        <article className={styles.panel} key={active.id}>
          <div className={styles.description}>
            <div className={styles.category}>
              <ActiveIcon size={17} aria-hidden="true" /> {active.name}
            </div>
            <h2>{active.headline}</h2>
            <p className={styles.summary}>{active.description}</p>
            <ul className={styles.features}>
              {active.features.map((feature) => (
                <li key={feature}>
                  <Check size={16} aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className={styles.actions}>
              <Link className={styles.primary} href={'/cotizador?type=' + active.quoteType}>
                Cotizar solución <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <button
                className={styles.secondary}
                type="button"
                onClick={() => setIsDemoOpen(true)}
              >
                Ver demo <ExternalLink size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className={styles.preview}>
            <div className={styles.previewTop}>
              <span className={styles.previewMark} aria-hidden="true">
                <ActiveIcon size={16} />
              </span>
              <span>Ejemplo interactivo</span>
            </div>
            <div className={styles.previewBody}>
              <div className={styles.previewName}>{active.previewTitle}</div>
              <div className={styles.steps} aria-label="Secciones del ejemplo">
                {active.previewSteps.map((step, index) => (
                  <button
                    key={step.label}
                    type="button"
                    aria-pressed={previewIndex === index}
                    onClick={() => setPreviewIndex(index)}
                  >
                    {step.label}
                  </button>
                ))}
              </div>
              <h3>{preview.heading}</h3>
              <ul className={styles.rows}>
                {preview.rows.map((row) => (
                  <li key={row.name}>
                    <span>{row.name}</span>
                    <strong>{row.detail}</strong>
                  </li>
                ))}
              </ul>
              <p className={styles.previewFooter}>
                <span />
                {preview.footer}
              </p>
            </div>
          </div>
        </article>
        <div className={styles.more}>
          <Link href="/linux">
            También ofrecemos terminales Linux <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <ProductDemo
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        productType={active.demoType}
      />
    </section>
  )
}
