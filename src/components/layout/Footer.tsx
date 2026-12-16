/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * Footer V1 — Studio Minimalist (Aerospace / xSpace precision):
 * - Ultra-compacto, silencioso y geométrico
 * - Horizonte láser 1px (.fx-footer-horizon), dot-grid sutil, enlaces mono con .fx-underline-glide
 * - Placa central EXEPAGINASWEB.COM con efecto Matrix scramble al pasar el cursor
 */
'use client'

import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import Logo from './Logo'
import LanguageSwitcher from './LanguageSwitcher'
import { MatrixScramble } from '@/components/Effects/MatrixText'
import { getWhatsAppUrl, DISPLAY_WHATSAPP_NUMBER } from '@/core/utils/whatsappUtils'

interface SocialIconProps {
  className?: string
  size?: number
}

const GithubIcon = ({ className = 'w-3.5 h-3.5', size = 13 }: SocialIconProps) => (
  <svg
    role="img"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
)

const LinkedinIcon = ({ className = 'w-3.5 h-3.5', size = 13 }: SocialIconProps) => (
  <svg
    role="img"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)

const InstagramIcon = ({ className = 'w-3.5 h-3.5', size = 13 }: SocialIconProps) => (
  <svg
    role="img"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const Footer = () => {
  const { t } = useTranslation()
  const safeT = (key: string, fallback: string) => {
    const res = t(key, fallback)
    return !res || res === key || res.startsWith('footer.') ? fallback : res
  }

  const navLinks = [
    { href: '/portafolio', label: safeT('footer.nav_portafolio', 'Portafolio') },
    { href: '/cotizador', label: safeT('footer.nav_cotizador', 'Cotizador') },
    { href: '/linux', label: safeT('footer.nav_linux', 'Linux POS') },
    { href: '/dashboard', label: safeT('footer.nav_dashboard', 'Panel') },
  ]

  return (
    <footer className="relative z-30 mt-10 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/95 dark:bg-[#03050a]/96 backdrop-blur-xl">
      {/* Capa decorativa aislada con overflow-hidden para no recortar el menú de idiomas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="fx-footer-horizon h-full w-full">
          {/* Textura dot-grid ultra-sutil */}
          <div className="absolute inset-0 fx-dot-grid text-slate-400/15 dark:text-white/[0.04]" />

          {/* Aura ambiental discreta en el horizonte */}
          <div
            className="fx-ambient-breathe absolute -bottom-24 left-1/2 -translate-x-1/2 h-40 w-[min(640px,88vw)] rounded-full opacity-[0.07] dark:opacity-[0.11]"
            style={{
              background:
                'radial-gradient(ellipse 65% 55% at 50% 60%, rgba(16, 185, 129, 0.55), transparent 72%)',
            }}
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 pt-6 pb-5 sm:px-8 sm:pt-7 sm:pb-6">
        {/* ============================================================
            1. FILA DE ESTUDIO COMPACTA (1 SOLA LÍNEA EN DESKTOP)
           ============================================================ */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          {/* Izquierda: Firma mínima de estudio */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md"
            >
              <span className="sr-only">ExePaginasWeb, inicio</span>
              <Logo size={24} className="shrink-0" />
              <span
                aria-hidden="true"
                className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-slate-950 dark:text-white"
              >
                ExePaginasWeb
              </span>
            </Link>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-white/15">
              /
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              {safeT('footer.tagline_studio', 'PyMEs · Nube $0/mes · Rosario, AR')}
            </span>
          </div>

          {/* Derecha: 5 accesos en mono uppercase + WhatsApp pill + redes */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
            <nav
              aria-label="Navegación de pie de página"
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em]"
            >
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="fx-underline-glide text-slate-600 dark:text-slate-400 transition-colors duration-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/classic#contact"
                className="fx-underline-glide text-slate-600 dark:text-slate-400 transition-colors duration-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
              >
                {safeT('nav.contacto', 'Contacto')}
              </Link>
            </nav>

            <div className="flex items-center gap-1.5">
              <a
                href={getWhatsAppUrl('¡Hola Exequiel! Quiero consultar por un proyecto web.')}
                target="_blank"
                rel="noopener noreferrer"
                className="fx-subcard-float fx-sheen-card inline-flex items-center gap-2 rounded-[6px] border border-slate-900/[0.1] dark:border-white/[0.11] bg-slate-950/[0.03] dark:bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-slate-800 dark:text-slate-200 hover:border-slate-900/[0.2] dark:hover:border-white/[0.22] hover:text-slate-950 dark:hover:text-white"
              >
                <span
                  aria-hidden="true"
                  className="w-[2.5px] h-2.5 rounded-[1px] bg-emerald-500 dark:bg-emerald-400 shrink-0"
                />
                <span className="tabular-nums">{DISPLAY_WHATSAPP_NUMBER}</span>
                <ArrowUpRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
              </a>

              <a
                href="https://github.com/ExeDevCentral"
                target="_blank"
                rel="noopener noreferrer"
                className="fx-subcard-float inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/90 dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 hover:border-white/30 hover:text-slate-950 dark:hover:text-white"
                aria-label="GitHub"
                title="GitHub ExeDevCentral"
              >
                <GithubIcon size={13} />
              </a>
              <a
                href="https://www.linkedin.com/in/exequiel-echevarria/"
                target="_blank"
                rel="noopener noreferrer"
                className="fx-subcard-float inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/90 dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 hover:border-white/30 hover:text-slate-950 dark:hover:text-white"
                aria-label="LinkedIn"
                title="LinkedIn Exequiel Echevarría"
              >
                <LinkedinIcon size={13} />
              </a>
              <a
                href="https://www.instagram.com/exequiel.echevarria/"
                target="_blank"
                rel="noopener noreferrer"
                className="fx-subcard-float inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/90 dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 hover:border-white/30 hover:text-slate-950 dark:hover:text-white"
                aria-label="Instagram"
                title="Instagram @exequiel.echevarria"
              >
                <InstagramIcon size={13} />
              </a>
            </div>
          </div>
        </div>

        {/* ============================================================
            2. PLACA CENTRAL ESTILO ESTUDIO: EXEPAGINASWEB.COM (MATRIX HOVER)
           ============================================================ */}
        <div className="my-4 sm:my-5 py-3.5 sm:py-4 border-y border-slate-200/75 dark:border-white/[0.06] flex items-center justify-center">
          <div
            aria-label="Exepaginasweb.com"
            className="group inline-flex items-center justify-center px-2 py-0.5"
          >
            <MatrixScramble
              text="EXEPAGINASWEB.COM"
              palette="matrix"
              glow="strong"
              cascade
              cascadeMs={40}
              className="text-[clamp(1.15rem,3.4vw,2.55rem)] font-semibold tracking-[0.22em] leading-none text-slate-900/22 dark:text-white/18 group-hover:text-emerald-600/85 dark:group-hover:text-emerald-300/90 transition-colors duration-500"
            />
          </div>
        </div>

        {/* ============================================================
            3. BARRA LEGAL TELEMÉTRICA COMPACTA
           ============================================================ */}
        <div className="flex flex-col items-start justify-between gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-500 dark:text-slate-500 sm:flex-row sm:items-center md:pl-32 md:pr-56 xl:pl-16 xl:pr-44">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            <p className="select-none text-slate-600 dark:text-slate-400">
              © 2025 Exequiel Echevarría
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-white/15">
              ·
            </span>
            <Link
              href="/terminos"
              className="fx-underline-glide transition-colors hover:text-slate-950 dark:hover:text-white"
            >
              {safeT('footer.terminos', 'Términos')}
            </Link>
            <Link
              href="/privacidad"
              className="fx-underline-glide transition-colors hover:text-slate-950 dark:hover:text-white"
            >
              {safeT('footer.privacidad', 'Privacidad')}
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="mailto:Exemetal@hotmail.com?subject=Contacto%20ExePaginasWeb"
              className="fx-underline-glide normal-case tracking-normal text-[11px] text-slate-500 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white"
            >
              Contacto@exepaginasweb.com
            </a>
            <div className="flex items-center rounded border border-slate-200/80 dark:border-white/[0.08] px-1.5 py-0.5 normal-case tracking-normal">
              <LanguageSwitcher direction="up" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
