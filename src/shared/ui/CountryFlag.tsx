/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Banderas circulares minimalistas (SVG puro, geometría plana, sin emojis).
 * Capa hoja (`src/shared/ui/`) apta para Gateway, V1 Classic y V2 Cloud Utility.
 * Mapeo por idioma: es = Argentina, en = EE.UU., pt = Brasil, fr, de, zh, ar, eu.
 */

export type FlagCode = 'es' | 'en' | 'pt' | 'fr' | 'de' | 'zh' | 'ar' | 'eu'

const SUPPORTED_FLAG_CODES = new Set<FlagCode>(['es', 'en', 'pt', 'fr', 'de', 'zh', 'ar', 'eu'])

const EU_STARS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6
  return { x: 12 + 6 * Math.sin(angle), y: 12 - 6 * Math.cos(angle) }
})

/**
 * Normaliza cualquier código de idioma o región BCP-47 (ej. "es-AR", "en_GB", "pt-BR", "zh-Hans", "ar-SA")
 * a un código de bandera soportado o 'globe' como fallback (nunca un círculo vacío).
 */
export function normalizeFlagCode(code: string | null | undefined): FlagCode | 'globe' {
  if (!code) return 'globe'
  const prefix = code.trim().toLowerCase().replace(/_/g, '-').split('-')[0] ?? ''
  return SUPPORTED_FLAG_CODES.has(prefix as FlagCode) ? (prefix as FlagCode) : 'globe'
}

export interface CountryFlagProps {
  code: string
  size?: number
  className?: string
}

export function CountryFlag({ code, size = 20, className = '' }: Readonly<CountryFlagProps>) {
  const key = normalizeFlagCode(code)

  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/20 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="block h-full w-full" preserveAspectRatio="xMidYMid slice">
        {key === 'es' && (
          <>
            <rect width="24" height="24" fill="#74ACDF" />
            <rect y="8" width="24" height="8" fill="#FFFFFF" />
            <circle cx="12" cy="12" r="2.2" fill="#F6B40E" />
          </>
        )}
        {key === 'en' && (
          <>
            <rect width="24" height="24" fill="#FFFFFF" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} y={i * 5 - 1} width="24" height="2.6" fill="#B22234" />
            ))}
            <rect width="12" height="13" fill="#3C3B6E" />
          </>
        )}
        {key === 'pt' && (
          <>
            <rect width="24" height="24" fill="#009C3B" />
            <polygon points="12,3.5 22,12 12,20.5 2,12" fill="#FFDF00" />
            <circle cx="12" cy="12" r="4.2" fill="#002776" />
          </>
        )}
        {key === 'fr' && (
          <>
            <rect width="8" height="24" fill="#002654" />
            <rect x="8" width="8" height="24" fill="#FFFFFF" />
            <rect x="16" width="8" height="24" fill="#ED2939" />
          </>
        )}
        {key === 'de' && (
          <>
            <rect width="24" height="8" fill="#000000" />
            <rect y="8" width="24" height="8" fill="#DD0000" />
            <rect y="16" width="24" height="8" fill="#FFCE00" />
          </>
        )}
        {key === 'zh' && (
          <>
            <rect width="24" height="24" fill="#DE2910" />
            <polygon
              points="8,5 9.2,8.4 12.8,8.5 9.9,10.7 11,14.1 8,12 5,14.1 6.1,10.7 3.2,8.5 6.8,8.4"
              fill="#FFDE00"
            />
          </>
        )}
        {key === 'ar' && (
          <>
            <rect width="24" height="8" fill="#007A3D" />
            <rect y="8" width="24" height="8" fill="#FFFFFF" />
            <rect y="16" width="24" height="8" fill="#000000" />
            <rect width="9" height="24" fill="#CE1126" />
          </>
        )}
        {key === 'eu' && (
          <>
            <rect width="24" height="24" fill="#003399" />
            {EU_STARS.map((st, i) => (
              <circle key={i} cx={st.x.toFixed(2)} cy={st.y.toFixed(2)} r="1" fill="#FFCC00" />
            ))}
          </>
        )}
        {key === 'globe' && (
          <>
            <rect width="24" height="24" fill="#0f172a" />
            <circle cx="12" cy="12" r="8" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
            <ellipse
              cx="12"
              cy="12"
              rx="3.8"
              ry="8"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.3"
            />
            <line x1="4" y1="12" x2="20" y2="12" stroke="#38bdf8" strokeWidth="1.3" />
          </>
        )}
      </svg>
    </span>
  )
}
