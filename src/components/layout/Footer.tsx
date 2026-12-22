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
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import BackToTopButton from './BackToTopButton'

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

const Footer = ({ showContactControls = false }: { showContactControls?: boolean }) => {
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

  const socialLinks = [
    { href: 'https://github.com/ExeDevCentral', label: 'GitHub', Icon: GithubIcon },
    {
      href: 'https://www.linkedin.com/in/exequiel-echevarria/',
      label: 'LinkedIn',
      Icon: LinkedinIcon,
    },
    {
      href: 'https://www.instagram.com/exequiel.echevarria/',
      label: 'Instagram',
      Icon: InstagramIcon,
    },
  ]

  return (
    <footer className="relative z-30 mt-10 border-t border-slate-200/80 bg-white/95 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#03050a]/95">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="fx-footer-horizon h-full w-full">
          <div className="absolute inset-0 fx-dot-grid text-slate-400/15 dark:text-white/[0.04]" />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-9 sm:px-8 sm:py-11">
        <div className="grid gap-x-12 gap-y-8 md:grid-cols-[1.1fr_1fr_1fr] lg:gap-x-16">
          <div className="space-y-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500"
              aria-label="ExePaginasWeb, inicio"
            >
              <Logo size={26} className="shrink-0" />
              <MatrixScramble
                text="EXEPAGINASWEB.COM"
                palette="matrix"
                glow="soft"
                cascade
                cascadeMs={40}
                className="font-mono text-[13px] font-semibold tracking-[0.12em] text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-300"
              />
            </Link>
            <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] text-slate-500 dark:text-slate-400">
              {safeT('footer.tagline_studio', 'PyMEs · Nube $0/mes · Rosario, AR')}
            </p>
          </div>

          <nav aria-label="Navegación de pie de página">
            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              {safeT('footer.explorar', 'Explorar')}
            </p>
            <div className="grid grid-cols-2 gap-x-5 gap-y-2.5">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="fx-underline-glide w-fit text-sm text-slate-700 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/classic#contact"
                className="fx-underline-glide w-fit text-sm text-slate-700 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              >
                {safeT('nav.contacto', 'Contacto')}
              </Link>
            </div>
          </nav>

          <div className="space-y-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              {safeT('nav.contacto', 'Contacto')}
            </p>
            <a
              href={getWhatsAppUrl('¡Hola Exequiel! Quiero consultar por un proyecto web.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium tabular-nums text-slate-800 hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-300"
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-emerald-500" />
              {DISPLAY_WHATSAPP_NUMBER}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <a
              href="mailto:Exemetal@hotmail.com?subject=Contacto%20ExePaginasWeb"
              className="fx-underline-glide block w-fit text-xs text-slate-600 dark:text-slate-400"
            >
              Contacto@exepaginasweb.com
            </a>
            {showContactControls && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('exe:open-ai-chat'))}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 dark:text-emerald-300"
              >
                <MessageCircle size={16} aria-hidden="true" />
                WhatsApp y asistente
              </button>
            )}
            <div className="flex items-center gap-2">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-slate-600 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400 dark:hover:text-emerald-300"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-slate-200/80 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
          <p className="text-xs text-slate-500 dark:text-slate-400">© 2025 Exequiel Echevarría</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {showContactControls && <BackToTopButton />}
            <Link
              href="/terminos"
              className="fx-underline-glide text-xs text-slate-600 dark:text-slate-400"
            >
              {safeT('footer.terminos', 'Términos')}
            </Link>
            <Link
              href="/privacidad"
              className="fx-underline-glide text-xs text-slate-600 dark:text-slate-400"
            >
              {safeT('footer.privacidad', 'Privacidad')}
            </Link>
            <div className="flex items-center rounded border border-slate-200/80 px-1.5 py-0.5 dark:border-white/[0.08]">
              <LanguageSwitcher direction="up" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
