/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { createRevealTransition, MOTION } from '@/lib/motion'
import { ti } from '@/core/i18n/typedT'
import {
  Calendar,
  ShoppingBag,
  Globe,
  CheckCircle2,
  Maximize2,
  X,
  Layers,
  ArrowUpRight,
  PlusCircle,
  Zap,
  FileText,
} from 'lucide-react'
import HudButton from '@/components/HudButton'
import LiveSystemLauncherButton from '@/components/ui/LiveSystemLauncherButton'
import {
  CyberPitchRadarIcon,
  CyberShopBagIcon,
  RestoiaEngineIcon,
  CyberMetricShield,
  CyberRocketLaunch,
} from '@/components/ui/MagnificentIcons'
import { INITIAL_PROJECTS, type Project } from '@/data/projects'

export const PortfolioSection: React.FC<{ featuredOnly?: boolean }> = ({
  featuredOnly = false,
}) => {
  const { t } = useTranslation()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  const CATEGORIES = [
    { id: 'all', label: t('portfolio.cat_todos'), icon: Layers },
    { id: 'saas', label: t('portfolio.cat_saas'), icon: Zap },
    { id: 'turnos', label: t('portfolio.cat_turnos'), icon: Calendar },
    { id: 'ecommerce', label: t('portfolio.cat_ecommerce'), icon: ShoppingBag },
    { id: 'web', label: t('portfolio.cat_web'), icon: Globe },
  ]

  const hasProjects = INITIAL_PROJECTS.length > 0
  const filteredProjects =
    activeCategory === 'all'
      ? INITIAL_PROJECTS
      : INITIAL_PROJECTS.filter((p) => p.category === activeCategory)
  const FEATURED_IDS = ['sevre', 'restoai', 'celstore']
  const visibleProjects = featuredOnly
    ? FEATURED_IDS.map((id) => INITIAL_PROJECTS.find((p) => p.id === id)).filter(
        (p): p is Project => Boolean(p)
      )
    : filteredProjects

  return (
    <section
      id="portafolio"
      className="scroll-mt-24 py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden z-10"
    >
      {/* Glows de fondo con transición difuminada vertical para evitar cortes entre secciones */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
        }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-87.5 bg-linear-to-r from-accent-cyan/8 to-accent-magenta/8 rounded-full blur-[130px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Encabezado Editorial Técnico */}
        <div className="text-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0)}
            className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[6px] border border-slate-900/[0.1] dark:border-white/[0.11] bg-slate-950/[0.03] dark:bg-white/[0.04] backdrop-blur-md mb-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] select-none"
          >
            <span
              aria-hidden="true"
              className="w-[2.5px] h-3 rounded-[1px] bg-emerald-500 dark:bg-emerald-400 shrink-0"
            />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
              {t('portfolio.fig_badge')}
            </span>
            <span
              aria-hidden="true"
              className="h-3 w-px bg-slate-900/12 dark:bg-white/15 shrink-0"
            />
            <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-950 dark:text-white">
              LIVE
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.05)}
            className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-foreground mb-4"
          >
            {t('portfolio.heading_prefix')}{' '}
            <span className="font-serif italic text-brand">{t('portfolio.real_production')}</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.09)}
            className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto"
          >
            {t('portfolio.subtitulo')}
          </motion.p>

          {/* Acceso a CV Profesional */}
          <motion.div
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.13)}
            className="mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <HudButton
              href="https://cv-xi-swart.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="sm"
              label={t('portfolio.ver_cv')}
              icon={<FileText className="w-3.5 h-3.5 text-brand" />}
              iconPosition="left"
            />
          </motion.div>
        </div>

        {/* Si hay proyectos cargados, renderiza filtros y grid */}
        {hasProjects ? (
          <>
            {/* Botones de Categorías */}
            {!featuredOnly && (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon
                  const isActive = activeCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-[2px] font-mono text-xs tracking-wider uppercase transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-brand/15 border border-brand text-brand shadow-xs'
                          : 'bg-card/70 hover:bg-card border border-border dark:border-border-tech text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{cat.label}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* Grid de Láminas de Obra */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleProjects.map((project, idx) => {
                const projectLaser =
                  project.id === 'sportmanager'
                    ? 'via-cyan-500/90 dark:via-cyan-400'
                    : project.id === 'celstore'
                      ? 'via-fuchsia-500/90 dark:via-fuchsia-400'
                      : project.id === 'restoai'
                        ? 'via-amber-500/90 dark:via-amber-400'
                        : 'via-emerald-500/90 dark:via-emerald-400'

                const projectHoverShadow =
                  project.id === 'sportmanager'
                    ? 'hover:shadow-[0_24px_50px_-12px_rgba(6,182,212,0.25),0_0_25px_rgba(6,182,212,0.12)] hover:border-cyan-500/60'
                    : project.id === 'celstore'
                      ? 'hover:shadow-[0_24px_50px_-12px_rgba(217,70,239,0.25),0_0_25px_rgba(217,70,239,0.12)] hover:border-fuchsia-500/60'
                      : project.id === 'restoai'
                        ? 'hover:shadow-[0_24px_50px_-12px_rgba(245,158,11,0.25),0_0_25px_rgba(245,158,11,0.12)] hover:border-amber-500/60'
                        : 'hover:shadow-[0_24px_50px_-12px_rgba(16,185,129,0.25),0_0_25px_rgba(16,185,129,0.12)] hover:border-emerald-500/60'

                return (
                  <div key={project.id} className="h-full flex flex-col">
                    {/* Tarjeta limpia estilo Astryx Editorial */}
                    <div
                      className={`fx-card-lift fx-sheen-card relative h-full flex flex-col justify-between bg-white/95 dark:bg-[#090e1a]/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.08] rounded-2xl shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)] ${projectHoverShadow} overflow-hidden group`}
                    >
                      {/* Haz láser perimetral superior de 1px */}
                      <div
                        className={`pointer-events-none absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent ${projectLaser} to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300 z-30`}
                      />

                      {/* Imagen del proyecto (sin sobrecarga de badges) */}
                      <div className="relative aspect-16/10 overflow-hidden bg-slate-900 border-b border-slate-200/80 dark:border-white/[0.08]">
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/35 to-transparent opacity-90 group-hover:opacity-75 transition-opacity" />

                        {/* Único badge de estado arquitectónico sobre imagen */}
                        <div className="absolute top-3.5 left-3.5">
                          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-slate-950/75 backdrop-blur-md border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.3)] text-[10px] font-mono uppercase tracking-[0.11em] text-slate-100 font-semibold">
                            <span
                              aria-hidden="true"
                              className="w-[2.5px] h-2.5 rounded-[1px] bg-emerald-400 shrink-0"
                            />
                            {ti(
                              t,
                              `portfolio.items.${project.id}.statusLabel`,
                              project.statusLabel || t('portfolio.en_produccion')
                            )}
                          </span>
                        </div>

                        {/* Acceso rápido a link externo */}
                        {project.link && (
                          <a
                            href={project.link}
                            target={featuredOnly && project.id === 'sevre' ? '_self' : '_blank'}
                            rel="noopener noreferrer"
                            aria-label={t('portfolio.view_live_aria', {
                              defaultValue: 'Ver sitio web de {{title}} en producción',
                              title: ti(t, `portfolio.items.${project.id}.title`, project.title),
                            })}
                            className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 text-slate-200 hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-400 transition-colors flex items-center justify-center cursor-pointer"
                            title={t('portfolio.view_live_aria', {
                              defaultValue: 'Ver sitio web de {{title}} en producción',
                              title: ti(t, `portfolio.items.${project.id}.title`, project.title),
                            })}
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {/* Título en tarjeta */}
                        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block mb-0.5 font-semibold">
                              0{idx + 1} ·{' '}
                              {ti(t, `portfolio.items.${project.id}.client`, project.client)}
                            </span>
                            <h3 className="text-base sm:text-lg font-bold text-white font-display leading-tight group-hover:text-emerald-300 transition-colors">
                              {ti(t, `portfolio.items.${project.id}.title`, project.title)}
                            </h3>
                          </div>
                        </div>
                      </div>

                      {/* Contenido & Detalles */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 min-h-[3.2rem]">
                          {ti(t, `portfolio.items.${project.id}.description`, project.description)}
                        </p>

                        {/* Métricas destacadas limpias sin sombra pesada */}
                        <div className="grid grid-cols-2 divide-x divide-slate-200/80 dark:divide-white/[0.08] py-2.5 px-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07] text-center">
                          {project.metrics.map((m, mIdx) => (
                            <div key={m.label} className="px-2">
                              <div className="text-sm font-bold text-slate-950 dark:text-white font-mono">
                                {ti(
                                  t,
                                  `portfolio.items.${project.id}.metric_${mIdx}_value`,
                                  m.value
                                )}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                                {ti(
                                  t,
                                  `portfolio.items.${project.id}.metric_${mIdx}_label`,
                                  m.label
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Tags tecnológicos */}
                        <div className="flex flex-wrap gap-1.5 min-h-6">
                          {project.tags.map((tTag) => (
                            <span
                              key={tTag}
                              className="px-2 py-0.5 rounded-md bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-[10px] font-mono font-medium text-slate-600 dark:text-slate-300"
                            >
                              {tTag}
                            </span>
                          ))}
                        </div>

                        {/* Acciones principales */}
                        <div className="pt-3.5 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 mt-auto">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1.5 transition-colors cursor-pointer py-1 font-semibold"
                          >
                            <Maximize2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>{t('portfolio.detalles')}</span>
                          </button>

                          {project.link && (
                            <LiveSystemLauncherButton
                              label={
                                project.id === 'sportmanager'
                                  ? t('portfolio.launch_padel')
                                  : project.id === 'celstore'
                                    ? t('portfolio.launch_celstore')
                                    : project.id === 'restoai'
                                      ? t('portfolio.launch_restoai')
                                      : project.id === 'owleye'
                                        ? t('portfolio.launch_owleye')
                                        : project.id === 'sevre'
                                          ? t('portfolio.launch_sevre')
                                          : t('portfolio.launch_default')
                              }
                              sublabel={t('portfolio.launch_sublabel')}
                              href={project.link}
                              icon={
                                project.id === 'sportmanager' ? (
                                  <CyberPitchRadarIcon size={16} />
                                ) : project.id === 'celstore' || project.id === 'sevre' ? (
                                  <CyberShopBagIcon size={16} />
                                ) : project.id === 'restoai' ? (
                                  <RestoiaEngineIcon size={16} />
                                ) : project.id === 'owleye' ? (
                                  <CyberMetricShield size={16} />
                                ) : (
                                  <CyberRocketLaunch size={16} />
                                )
                              }
                              color={
                                project.id === 'sportmanager'
                                  ? 'cyan'
                                  : project.id === 'celstore'
                                    ? 'fuchsia'
                                    : project.id === 'restoai'
                                      ? 'amber'
                                      : 'emerald'
                              }
                              target={featuredOnly && project.id === 'sevre' ? '_self' : undefined}
                              compact
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Tarjeta de "+ Tu Proyecto Custom" estilo Lámina Técnica */}
              <div className="relative rounded-2xl border-2 border-dashed border-emerald-500/40 bg-white/80 dark:bg-card/40 p-6 flex flex-col items-center justify-center text-center space-y-4 hover:border-emerald-500 hover:shadow-xl transition-all duration-300 min-h-95">
                <span
                  className="absolute top-2 left-2 text-xs font-mono text-emerald-500 select-none pointer-events-none"
                  aria-hidden="true"
                >
                  +
                </span>
                <span
                  className="absolute -top-1.5 -right-1 text-xs font-mono text-brand select-none pointer-events-none"
                  aria-hidden="true"
                >
                  +
                </span>
                <span
                  className="absolute -bottom-1.5 -left-1 text-xs font-mono text-brand select-none pointer-events-none"
                  aria-hidden="true"
                >
                  +
                </span>
                <span
                  className="absolute -bottom-1.5 -right-1 text-xs font-mono text-brand select-none pointer-events-none"
                  aria-hidden="true"
                >
                  +
                </span>

                <div className="w-10 h-10 rounded-[2px] bg-emerald-600 dark:bg-brand/10 border border-emerald-700/20 dark:border-brand/30 flex items-center justify-center text-white">
                  <PlusCircle className="w-5 h-5" />
                </div>

                <div>
                  <span className="font-mono text-[10px] text-brand uppercase tracking-wider block mb-1">
                    {t('portfolio.custom_card_badge')}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold font-display text-foreground mb-1">
                    {t('portfolio.custom_card_titulo')}
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                    {t('portfolio.custom_card_desc')}
                  </p>
                </div>

                <HudButton
                  href="/cotizador"
                  size="sm"
                  variant="primary"
                  label={t('portfolio.pedir_presupuesto')}
                  icon={<Zap className="w-3.5 h-3.5" />}
                  iconPosition="left"
                />
              </div>
            </div>
          </>
        ) : (
          /* Vista destacada cuando no hay proyectos individuales en lista */
          <motion.div
            initial={{ opacity: 0, y: MOTION.reveal.y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION.reveal.viewport}
            transition={createRevealTransition(0.06)}
            className="max-w-4xl mx-auto rounded-3xl border border-accent-cyan/30 bg-card/70 backdrop-blur-2xl p-8 sm:p-12 shadow-2xl relative overflow-hidden text-center"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-accent-cyan/10 rounded-full blur-[90px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-magenta/10 rounded-full blur-[90px] pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex p-3 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan mb-2">
                <Zap className="w-8 h-8" />
              </div>

              <h3 className="text-2xl sm:text-4xl font-black font-montserrat text-foreground tracking-tight">
                {t('portfolio.banner_titulo')}
              </h3>

              <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                {t('portfolio.banner_desc')}
              </p>

              {/* Grid de capacidades */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-left">
                <div className="p-4 rounded-2xl bg-background/60 border border-border space-y-1.5">
                  <div className="flex items-center gap-2 text-accent-cyan font-bold text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{t('portfolio.cap_saas')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t('portfolio.cap_saas_desc')}</p>
                </div>

                <div className="p-4 rounded-2xl bg-background/60 border border-border space-y-1.5">
                  <div className="flex items-center gap-2 text-accent-cyan font-bold text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{t('portfolio.cap_ecommerce')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('portfolio.cap_ecommerce_desc')}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-background/60 border border-border space-y-1.5">
                  <div className="flex items-center gap-2 text-accent-cyan font-bold text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{t('portfolio.cap_turnos')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t('portfolio.cap_turnos_desc')}</p>
                </div>

                <div className="p-4 rounded-2xl bg-background/60 border border-border space-y-1.5">
                  <div className="flex items-center gap-2 text-accent-cyan font-bold text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{t('portfolio.cap_webs')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t('portfolio.cap_webs_desc')}</p>
                </div>
              </div>

              {/* Botón CTA */}
              <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
                <HudButton
                  href="/cotizador"
                  variant="primary"
                  size="md"
                  label={t('portfolio.cta_cotizar')}
                  icon={<Zap className="w-4 h-4" />}
                  iconPosition="left"
                />

                {featuredOnly && (
                  <HudButton
                    href="/portafolio"
                    variant="secondary"
                    size="md"
                    label={t('portfolio.ver_todos')}
                    icon={<ArrowUpRight className="w-4 h-4 text-accent-cyan" />}
                    iconPosition="right"
                  />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modal de Detalle Completo del Proyecto */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
            <motion.div
              role="dialog"
              aria-modal="true"
              data-lenis-prevent
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 font-black text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>
                      {ti(
                        t,
                        `portfolio.items.${selectedProject.id}.statusLabel`,
                        selectedProject.statusLabel || t('portfolio.en_produccion')
                      )}
                    </span>
                  </span>
                  <span className="px-3 py-1 rounded-full bg-accent-cyan/20 text-accent-cyan font-bold text-xs uppercase tracking-wider">
                    {ti(
                      t,
                      `portfolio.items.${selectedProject.id}.categoryLabel`,
                      selectedProject.categoryLabel
                    )}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-foreground font-montserrat">
                  {ti(t, `portfolio.items.${selectedProject.id}.title`, selectedProject.title)}
                </h3>
                <p className="text-xs text-muted-foreground font-medium">
                  {t('portfolio.client_domain')}:{' '}
                  {ti(t, `portfolio.items.${selectedProject.id}.client`, selectedProject.client)}
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-border h-60 sm:h-72 bg-muted">
                <img
                  src={selectedProject.image}
                  alt={ti(t, `portfolio.items.${selectedProject.id}.title`, selectedProject.title)}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-foreground uppercase tracking-wider">
                  {t('portfolio.dev_summary')}
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {ti(
                    t,
                    `portfolio.items.${selectedProject.id}.description`,
                    selectedProject.description
                  )}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-foreground uppercase tracking-wider">
                  {t('portfolio.key_features')}
                </h4>
                <div className="space-y-2">
                  {selectedProject.highlights.map((h, hIdx) => (
                    <div
                      key={h}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground/90"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        {ti(t, `portfolio.items.${selectedProject.id}.highlight_${hIdx}`, h)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-5 py-2.5 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-muted transition-colors"
                >
                  {t('portfolio.close')}
                </button>

                {selectedProject.link && (
                  <LiveSystemLauncherButton
                    label={
                      selectedProject.id === 'sportmanager'
                        ? t('portfolio.modal_open_sportmanager')
                        : selectedProject.id === 'celstore'
                          ? t('portfolio.modal_open_celstore')
                          : selectedProject.id === 'restoai'
                            ? t('portfolio.modal_open_restoai')
                            : selectedProject.id === 'sevre'
                              ? t('portfolio.modal_open_sevre')
                              : t('portfolio.modal_open_default')
                    }
                    sublabel={t('portfolio.modal_open_sublabel')}
                    href={selectedProject.link}
                    icon={
                      selectedProject.id === 'sportmanager' ? (
                        <CyberPitchRadarIcon size={18} />
                      ) : selectedProject.id === 'celstore' || selectedProject.id === 'sevre' ? (
                        <CyberShopBagIcon size={18} />
                      ) : selectedProject.id === 'restoai' ? (
                        <RestoiaEngineIcon size={18} />
                      ) : (
                        <CyberRocketLaunch size={18} />
                      )
                    }
                    color={
                      selectedProject.id === 'sportmanager'
                        ? 'cyan'
                        : selectedProject.id === 'celstore'
                          ? 'fuchsia'
                          : selectedProject.id === 'restoai'
                            ? 'amber'
                            : 'emerald'
                    }
                    target={featuredOnly && selectedProject.id === 'sevre' ? '_self' : undefined}
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default PortfolioSection
