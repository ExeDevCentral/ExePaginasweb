/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
'use client'

import { useTranslation } from 'react-i18next'
import Link from 'next/link'

import Logo from './Logo'
import LanguageSwitcher from './LanguageSwitcher'
import { getWhatsAppUrl, DISPLAY_WHATSAPP_NUMBER } from '@/core/utils/whatsappUtils'

interface SocialIconProps {
  className?: string
  size?: number
}

const GithubIcon = ({ className = 'w-4 h-4', size = 16 }: SocialIconProps) => (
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

const LinkedinIcon = ({ className = 'w-4 h-4', size = 16 }: SocialIconProps) => (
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

const InstagramIcon = ({ className = 'w-4 h-4', size = 16 }: SocialIconProps) => (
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

  return (
    <footer className="relative z-10 mt-14 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#070b14]/92 backdrop-blur-md fx-inner-highlight">
      <div className="mx-auto max-w-6xl px-6 pt-11 pb-10 sm:px-8 sm:pt-12 sm:pb-11">
        {/* Grilla balanceada 4 + 3 + 2 + 3: cero quiebres de 2 líneas y proporciones compactas */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Columna 1: Marca, Autoría Directa y Redes (4 cols) */}
          <div className="space-y-4 lg:col-span-4 lg:pr-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 rounded-md"
            >
              <span className="sr-only">ExePaginasWeb, inicio</span>
              <Logo size={34} className="shrink-0" />
              <span
                aria-hidden="true"
                className="font-display text-base font-semibold tracking-tight text-slate-950 dark:text-white"
              >
                ExePaginas
                <span className="font-normal text-slate-500 dark:text-slate-400">Web</span>
              </span>
            </Link>

            <p className="max-w-[34ch] text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
              {t('footer.descripcion') ||
                'Arquitectura web, sistemas a medida y software con 100% código propio para empresas que buscan control total y cero dependencias.'}
            </p>

            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-500">
              Exequiel Echevarría · Architect · Rosario, AR
            </p>

            <div className="flex items-center gap-2 pt-0.5">
              <a
                href="https://github.com/ExeDevCentral"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/85 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 transition-colors hover:border-slate-400 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-white"
                aria-label="GitHub"
                title="GitHub ExeDevCentral"
              >
                <GithubIcon size={14} />
              </a>
              <a
                href="https://www.linkedin.com/in/exequiel-echevarria/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/85 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 transition-colors hover:border-slate-400 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-white"
                aria-label="LinkedIn"
                title="LinkedIn Exequiel Echevarría"
              >
                <LinkedinIcon size={14} />
              </a>
              <a
                href="https://www.instagram.com/exequiel.echevarria/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/85 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 transition-colors hover:border-slate-400 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-white"
                aria-label="Instagram"
                title="Instagram @exequiel.echevarria"
              >
                <InstagramIcon size={14} />
              </a>
            </div>
          </div>

          {/* Columna 2: Soluciones (3 cols para que cada ítem viva limpio en 1 sola línea) */}
          <div className="lg:col-span-3">
            <h3 className="mb-3 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-slate-900 dark:text-slate-200">
              {t('footer.soluciones_saas') || 'Soluciones'}
            </h3>
            <ul className="space-y-2 text-[13px]">
              <li>
                <Link
                  href="/soluciones"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_sistemas') || 'Sistemas a Medida'}
                </Link>
              </li>
              <li>
                <Link
                  href="/tienda"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_tienda') || 'Tienda & E-Commerce'}
                </Link>
              </li>
              <li>
                <Link
                  href="/soluciones#peluqueria"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_turnos') || 'Turnos & Reservas'}
                </Link>
              </li>
              <li>
                <Link
                  href="/soluciones#canchas"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_canchas') || 'Canchas & Clubes'}
                </Link>
              </li>
              <li>
                <Link
                  href="/linux"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_linux') || 'Linux POS & Nodos'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Plataforma (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="mb-3 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-slate-900 dark:text-slate-200">
              {t('footer.plataforma') || 'Plataforma'}
            </h3>
            <ul className="space-y-2 text-[13px]">
              <li>
                <Link
                  href="/dashboard"
                  className="font-medium text-slate-900 dark:text-slate-100 transition-colors hover:text-emerald-700 dark:hover:text-emerald-400 whitespace-nowrap"
                >
                  {safeT('footer.nav_dashboard', 'Panel de Clientes')}
                </Link>
              </li>
              <li>
                <Link
                  href="/cotizador"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_cotizador') || 'Cotizador'}
                </Link>
              </li>
              <li>
                <Link
                  href="/demos"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_demo') || 'Demos'}
                </Link>
              </li>
              <li>
                <Link
                  href="/portafolio"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_portafolio') || 'Portafolio'}
                </Link>
              </li>
              <li>
                <Link
                  href="/precios"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_precios') || 'Precios & Planes'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Contacto Directo (3 cols) */}
          <div className="lg:col-span-3">
            <h3 className="mb-3 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-slate-900 dark:text-slate-200">
              {t('footer.canales_legal') || 'Contacto'}
            </h3>
            <ul className="space-y-2 text-[13px]">
              <li>
                <a
                  href="mailto:Exemetal@hotmail.com?subject=Contacto%20ExePaginasWeb"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Contacto@exepaginasweb.com
                </a>
              </li>
              <li>
                <a
                  href="mailto:Exemetal@hotmail.com?subject=Ventas%20y%20Cotizaciones%20ExePaginasWeb"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Ventas@exepaginasweb.com
                </a>
              </li>
              <li>
                <a
                  href={getWhatsAppUrl('¡Hola! Me gustaría cotizar un sistema a medida.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  WhatsApp {DISPLAY_WHATSAPP_NUMBER}
                </a>
              </li>
              <li>
                <Link
                  href="/classic#contact"
                  className="text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  {t('footer.nav_auditoria') || 'Auditoría Técnica'}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra Legal Compacta: reserva lateral derecha para despejar el FAB flotante sin estirar la altura */}
        <div className="mt-9 flex flex-col items-start justify-between gap-3 border-t border-slate-200/75 dark:border-white/[0.07] pt-5 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center md:pr-60 xl:pr-44">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <p className="select-none">
              © 2025 Exequiel Echevarría —{' '}
              <span className="font-medium text-slate-800 dark:text-slate-200">ExePaginasWeb</span>
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-white/15">
              ·
            </span>
            <Link
              href="/terminos"
              className="transition-colors hover:text-slate-900 dark:hover:text-white"
            >
              {safeT('footer.terminos', 'Términos')}
            </Link>
            <Link
              href="/privacidad"
              className="transition-colors hover:text-slate-900 dark:hover:text-white"
            >
              {safeT('footer.privacidad', 'Privacidad')}
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/ExeDevCentral"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[11px] text-slate-500 dark:text-slate-400 transition-colors hover:text-slate-900 dark:hover:text-white"
            >
              ExeDevCentral
            </a>
            <div className="flex items-center rounded-md border border-slate-200/80 dark:border-white/[0.08] px-1.5 py-0.5">
              <LanguageSwitcher direction="up" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
