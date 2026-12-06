/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
import type { PlanTier } from './resolvePlanTier'

export type Metric = {
  label: string
  value: string
  delta: string
  trend: 'up' | 'neutral' | 'down'
}

export type ActivityItem = {
  label: string
  time: string
  status: 'ok' | 'info' | 'warn'
}

export type PlanDashboardTheme = {
  tier: PlanTier
  title: string
  subtitle: string
  badge: string
  accent: string
  accentMuted: string
  border: string
  glow: string
  gradient: string
  chartBar: string
  metrics: Metric[]
  chartLabel: string
  chartValues: number[]
  activities: ActivityItem[]
  perks: string[]
  supportLabel: string
  supportDetail: string
}

export const PLAN_THEMES: Record<Exclude<PlanTier, 'none'>, PlanDashboardTheme> = {
  basico: {
    tier: 'basico',
    title: 'Centro de Operaciones Web',
    subtitle: 'Tu sitio web corporativo siempre online, veloz y seguro.',
    badge: 'Abono Básico Web',
    accent: 'text-[#38BDF8]',
    accentMuted: 'text-[#38BDF8]/70',
    border: 'border-border',
    glow: 'bg-[#0284C7]/10',
    gradient: 'from-card to-card/90',
    chartBar: 'from-[#4361EE] to-[#38BDF8]',
    metrics: [
      { label: 'Visitas del mes', value: '12.4K', delta: '+18.4% ↗', trend: 'up' },
      { label: 'Consultas recibidas', value: '48', delta: '+12.0% ↗', trend: 'up' },
      { label: 'Estado del Servicio', value: 'Operativo', delta: 'Monitoreado ↗', trend: 'up' },
      { label: 'Tickets de soporte', value: '0', delta: 'Sin demoras ↗', trend: 'up' },
    ],
    chartLabel: 'Tráfico Web Semanal',
    chartValues: [35, 50, 42, 68, 55, 82, 70],
    activities: [
      { label: 'Certificado SSL TLS 1.3 renovado y activo', time: 'hace 1h', status: 'ok' },
      { label: 'Optimización de caché Edge CDN completada', time: 'hace 4h', status: 'ok' },
      { label: 'Formulario de contacto sincronizado con email', time: 'hace 1d', status: 'ok' },
      { label: 'Auditoría mensual SEO y velocidad 100/100', time: 'hace 2d', status: 'ok' },
    ],
    perks: [
      'Hosting de Alta Velocidad (Vercel Edge)',
      'Certificado SSL Automático',
      'Mantenimiento y Actualizaciones',
      'Soporte Técnico Estándar',
    ],
    supportLabel: 'Soporte Técnico Estándar',
    supportDetail: 'Respuesta en 24h hábiles · Vía Ticket y Mail',
  },
  avanzado: {
    tier: 'avanzado',
    title: 'Panel de Gestión y Turnos',
    subtitle: 'Gestión de reservas, base de datos de clientes y automatizaciones en tiempo real.',
    badge: 'Abono Avanzado (Turnos & App)',
    accent: 'text-[#818CF8]',
    accentMuted: 'text-[#818CF8]/80',
    border: 'border-border',
    glow: 'bg-[#4361EE]/10',
    gradient: 'from-card to-card/90',
    chartBar: 'from-[#4361EE] to-[#818CF8]',
    metrics: [
      { label: 'Reservas del mes', value: '485', delta: '+24.8% ↗', trend: 'up' },
      { label: 'Clientes en base', value: '1,280', delta: '+15.3% ↗', trend: 'up' },
      { label: 'Tasa de ocupación', value: '94.2%', delta: '+6.1% ↗', trend: 'up' },
      { label: 'Notificaciones activas', value: '100%', delta: '100% OK ↗', trend: 'up' },
    ],
    chartLabel: 'Reservas y Citas por Día',
    chartValues: [45, 60, 52, 78, 68, 92, 80],
    activities: [
      {
        label: 'Turno confirmado — Sede Central (Cancha/Consultorio)',
        time: 'hace 4m',
        status: 'ok',
      },
      { label: 'Pago Mercado Pago / PayPal acreditado', time: 'hace 22m', status: 'ok' },
      { label: 'Recordatorio automático enviado al cliente', time: 'hace 1h', status: 'info' },
      { label: 'Backup diario de Supabase Postgres realizado', time: 'hace 3h', status: 'ok' },
    ],
    perks: [
      'Sistema de Turnos & Reservas Online 24/7',
      'Recordatorios Automáticos de Turnos',
      'Integración con Mercado Pago y PayPal',
      'Backups Diarios de Base de Datos',
      'Soporte Prioritario 24/7',
    ],
    supportLabel: 'Soporte Prioritario VIP',
    supportDetail: 'Mesa de ayuda y tickets en el panel · Respuesta < 2h',
  },
  premium: {
    tier: 'premium',
    title: 'Command Center Empresarial',
    subtitle: 'E-Commerce, múltiples sucursales, desarrollo a medida y bolsa de horas.',
    badge: 'Abono Premium Custom',
    accent: 'text-[#F59E0B]',
    accentMuted: 'text-[#F59E0B]/80',
    border: 'border-border',
    glow: 'bg-[#F59E0B]/10',
    gradient: 'from-card to-card/90',
    chartBar: 'from-[#4361EE] to-[#F59E0B]',
    metrics: [
      { label: 'Facturación del mes', value: '$1.48M', delta: '+32.4% ↗', trend: 'up' },
      { label: 'Órdenes procesadas', value: '842', delta: '+21.0% ↗', trend: 'up' },
      { label: 'Conversión Checkout', value: '3.9%', delta: '+0.8% ↗', trend: 'up' },
      { label: 'SLA de Respuesta', value: '< 30 min', delta: 'VIP 24/7 ↗', trend: 'up' },
    ],
    chartLabel: 'Ventas y Conversión Semanal',
    chartValues: [55, 65, 60, 85, 90, 95, 100],
    activities: [
      { label: 'Orden #1842 cobrada y despachada con éxito', time: 'hace 8m', status: 'ok' },
      {
        label: 'Reunión de consultoría estratégica y mejoras agendada',
        time: 'mañana 10:00',
        status: 'info',
      },
      { label: 'Nueva funcionalidad desplegada en Vercel Edge', time: 'hace 2h', status: 'ok' },
      { label: 'Monitoreo de alta concurrencia: 0 caídas', time: 'hace 5h', status: 'ok' },
    ],
    perks: [
      'Account Manager Dedicado',
      'Bolsa mensual de 4h de desarrollo a medida',
      'SLA de respuesta garantizado < 30 minutos',
      'Infraestructura multi-región de alta escala',
      'Auditoría y optimización trimestral de conversiones',
    ],
    supportLabel: 'Account Manager VIP Dedicado',
    supportDetail: 'Línea directa y llamadas privadas · Respuesta inmediata',
  },
}

export function getLocalizedPlanTheme(
  tier: Exclude<PlanTier, 'none'>,
  t: (key: string, defaultValue: string) => string
): PlanDashboardTheme {
  const base = PLAN_THEMES[tier]

  if (tier === 'basico') {
    return {
      ...base,
      title: t('dash.theme_basico_title', base.title),
      subtitle: t('dash.theme_basico_subtitle', base.subtitle),
      badge: t('dash.theme_basico_badge', base.badge),
      chartLabel: t('dash.theme_basico_chart', base.chartLabel),
      metrics: [
        {
          ...base.metrics[0]!,
          label: t('dash.theme_basico_m1_label', base.metrics[0]!.label),
        },
        {
          ...base.metrics[1]!,
          label: t('dash.theme_basico_m2_label', base.metrics[1]!.label),
        },
        {
          ...base.metrics[2]!,
          label: t('dash.theme_basico_m3_label', base.metrics[2]!.label),
          delta: t('dash.theme_basico_m3_delta', base.metrics[2]!.delta),
        },
        {
          ...base.metrics[3]!,
          label: t('dash.theme_basico_m4_label', base.metrics[3]!.label),
          delta: t('dash.theme_basico_m4_delta', base.metrics[3]!.delta),
        },
      ],
      activities: [
        {
          ...base.activities[0]!,
          label: t('dash.theme_basico_act_1', base.activities[0]!.label),
          time: t('dash.theme_basico_act_1_time', base.activities[0]!.time),
        },
        {
          ...base.activities[1]!,
          label: t('dash.theme_basico_act_2', base.activities[1]!.label),
          time: t('dash.theme_basico_act_2_time', base.activities[1]!.time),
        },
        {
          ...base.activities[2]!,
          label: t('dash.theme_basico_act_3', base.activities[2]!.label),
          time: t('dash.theme_basico_act_3_time', base.activities[2]!.time),
        },
        {
          ...base.activities[3]!,
          label: t('dash.theme_basico_act_4', base.activities[3]!.label),
          time: t('dash.theme_basico_act_4_time', base.activities[3]!.time),
        },
      ],
      perks: [
        t('dash.theme_basico_perk_1', base.perks[0]!),
        t('dash.theme_basico_perk_2', base.perks[1]!),
        t('dash.theme_basico_perk_3', base.perks[2]!),
        t('dash.theme_basico_perk_4', base.perks[3]!),
      ],
      supportLabel: t('dash.theme_basico_support_label', base.supportLabel),
      supportDetail: t('dash.theme_basico_support_detail', base.supportDetail),
    }
  }

  if (tier === 'avanzado') {
    return {
      ...base,
      title: t('dash.theme_avanzado_title', base.title),
      subtitle: t('dash.theme_avanzado_subtitle', base.subtitle),
      badge: t('dash.theme_avanzado_badge', base.badge),
      chartLabel: t('dash.theme_avanzado_chart', base.chartLabel),
      metrics: [
        {
          ...base.metrics[0]!,
          label: t('dash.theme_avanzado_m1_label', base.metrics[0]!.label),
        },
        {
          ...base.metrics[1]!,
          label: t('dash.theme_avanzado_m2_label', base.metrics[1]!.label),
        },
        {
          ...base.metrics[2]!,
          label: t('dash.theme_avanzado_m3_label', base.metrics[2]!.label),
        },
        {
          ...base.metrics[3]!,
          label: t('dash.theme_avanzado_m4_label', base.metrics[3]!.label),
        },
      ],
      activities: [
        {
          ...base.activities[0]!,
          label: t('dash.theme_avanzado_act_1', base.activities[0]!.label),
          time: t('dash.theme_avanzado_act_1_time', base.activities[0]!.time),
        },
        {
          ...base.activities[1]!,
          label: t('dash.theme_avanzado_act_2', base.activities[1]!.label),
          time: t('dash.theme_avanzado_act_2_time', base.activities[1]!.time),
        },
        {
          ...base.activities[2]!,
          label: t('dash.theme_avanzado_act_3', base.activities[2]!.label),
          time: t('dash.theme_avanzado_act_3_time', base.activities[2]!.time),
        },
        {
          ...base.activities[3]!,
          label: t('dash.theme_avanzado_act_4', base.activities[3]!.label),
          time: t('dash.theme_avanzado_act_4_time', base.activities[3]!.time),
        },
      ],
      perks: [
        t('dash.theme_avanzado_perk_1', base.perks[0]!),
        t('dash.theme_avanzado_perk_2', base.perks[1]!),
        t('dash.theme_avanzado_perk_3', base.perks[2]!),
        t('dash.theme_avanzado_perk_4', base.perks[3]!),
        t('dash.theme_avanzado_perk_5', base.perks[4]!),
      ],
      supportLabel: t('dash.theme_avanzado_support_label', base.supportLabel),
      supportDetail: t('dash.theme_avanzado_support_detail', base.supportDetail),
    }
  }

  return {
    ...base,
    title: t('dash.theme_premium_title', base.title),
    subtitle: t('dash.theme_premium_subtitle', base.subtitle),
    badge: t('dash.theme_premium_badge', base.badge),
    chartLabel: t('dash.theme_premium_chart', base.chartLabel),
    metrics: [
      {
        ...base.metrics[0]!,
        label: t('dash.theme_premium_m1_label', base.metrics[0]!.label),
      },
      {
        ...base.metrics[1]!,
        label: t('dash.theme_premium_m2_label', base.metrics[1]!.label),
      },
      {
        ...base.metrics[2]!,
        label: t('dash.theme_premium_m3_label', base.metrics[2]!.label),
      },
      {
        ...base.metrics[3]!,
        label: t('dash.theme_premium_m4_label', base.metrics[3]!.label),
      },
    ],
    activities: [
      {
        ...base.activities[0]!,
        label: t('dash.theme_premium_act_1', base.activities[0]!.label),
        time: t('dash.theme_premium_act_1_time', base.activities[0]!.time),
      },
      {
        ...base.activities[1]!,
        label: t('dash.theme_premium_act_2', base.activities[1]!.label),
        time: t('dash.theme_premium_act_2_time', base.activities[1]!.time),
      },
      {
        ...base.activities[2]!,
        label: t('dash.theme_premium_act_3', base.activities[2]!.label),
        time: t('dash.theme_premium_act_3_time', base.activities[2]!.time),
      },
      {
        ...base.activities[3]!,
        label: t('dash.theme_premium_act_4', base.activities[3]!.label),
        time: t('dash.theme_premium_act_4_time', base.activities[3]!.time),
      },
    ],
    perks: [
      t('dash.theme_premium_perk_1', base.perks[0]!),
      t('dash.theme_premium_perk_2', base.perks[1]!),
      t('dash.theme_premium_perk_3', base.perks[2]!),
      t('dash.theme_premium_perk_4', base.perks[3]!),
      t('dash.theme_premium_perk_5', base.perks[4]!),
    ],
    supportLabel: t('dash.theme_premium_support_label', base.supportLabel),
    supportDetail: t('dash.theme_premium_support_detail', base.supportDetail),
  }
}
