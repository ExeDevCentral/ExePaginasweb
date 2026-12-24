'use client'

/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * CyberNeonLogo: Animación cinemática coaxial ultra-fina en SVG/GPU para el isotipo de marca.
 * - Basado en los vectores matemáticos exactos de public/logo.svg (E, X, E + punto rojo).
 * - Doble capa coaxial: halo cromático de precisión (5.2px) + núcleo blanco quirúrgico (2.0px).
 * - Onda de choque fotónica sincronizada al impactar el punto rojo (ciclo ágil de 3.8s).
 */
import React, { useId } from 'react'

interface CyberNeonLogoProps {
  size?: number
  mobileSize?: number
  className?: string
  alt?: string
}

const PATH_E1 =
  'M 20 0 L 157.5 0 L 126 42 L 62 42 L 62 79 L 115 79 L 115 121 L 62 121 L 62 158 L 126 158 L 157.5 200 L 20 200 Z'
const PATH_X =
  'M 170 0 L 212 0 L 250 64.4 L 288 0 L 330 0 L 271 100 L 330 200 L 288 200 L 250 135.6 L 212 200 L 170 200 L 229 100 Z'
const PATH_E2 =
  'M 480 0 L 342.5 0 L 374 42 L 438 42 L 438 79 L 385 79 L 385 121 L 438 121 L 438 158 L 374 158 L 342.5 200 L 480 200 Z'
const JUMP_1 = 'M 148 4 Q 164 -28 178 4'
const JUMP_2 = 'M 322 4 Q 338 -28 352 4'
const JUMP_3 = 'M 476 188 Q 492 150 508 170'

export const CyberNeonLogo: React.FC<CyberNeonLogoProps> = ({
  size = 44,
  mobileSize,
  className = '',
  alt = 'ExePaginasWeb Cyber Logo',
}) => {
  const uid = useId().replace(/:/g, '')
  const laserId = `cyberLaser-${uid}`
  const laserXId = `cyberLaserX-${uid}`
  const glowId = `neonGlow-${uid}`
  // Ratio nativo de public/logo.svg: 535 x 200
  const width = size * (535 / 200)
  const height = size
  const hasResponsiveSize = typeof mobileSize === 'number' && mobileSize !== size
  const mobileWidth = hasResponsiveSize ? mobileSize * (535 / 200) : width
  const sizeStyle: React.CSSProperties = hasResponsiveSize
    ? ({
        '--cnl-mw': `${mobileWidth}px`,
        '--cnl-mh': `${mobileSize}px`,
        '--cnl-w': `${width}px`,
        '--cnl-h': `${height}px`,
      } as React.CSSProperties)
    : { width: `${width}px`, height: `${height}px` }
  const sizeClassName = hasResponsiveSize
    ? 'w-[var(--cnl-mw)] h-[var(--cnl-mh)] sm:w-[var(--cnl-w)] sm:h-[var(--cnl-h)]'
    : ''

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeClassName} ${className}`}
      style={sizeStyle}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 535 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible transform-gpu"
        style={{ filter: 'drop-shadow(0 0 8px rgba(56,189,248,0.28))' }}
      >
        <defs>
          {/* Gradientes fotónicos de alto impacto para el halo coaxial */}
          <linearGradient id={laserId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.65" />
            <stop offset="38%" stopColor="#38bdf8" stopOpacity="1" />
            <stop offset="72%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor="#e879f9" stopOpacity="1" />
          </linearGradient>
          <linearGradient id={laserXId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.85" />
            <stop offset="38%" stopColor="#fde047" stopOpacity="1" />
            <stop offset="72%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="1" />
          </linearGradient>

          {/* Filtro doble escala nítido: aura estrecha + halo fotónico suave */}
          <filter id={glowId} x="-35%" y="-45%" width="170%" height="190%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="tightGlow" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.8" result="wideGlow" />
            <feMerge>
              <feMergeNode in="wideGlow" />
              <feMergeNode in="tightGlow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* CAPA 1: CUERPO PRINCIPAL DEL LOGO CON CONTORNO ESPECULAR FINO */}
        <g
          className="transition-opacity duration-300 text-slate-900 dark:text-white"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1.2"
          strokeLinejoin="round"
        >
          <path d={PATH_E1} className="fill-slate-900 dark:fill-white" />
          <path d={PATH_X} className="fill-yellow-500 dark:fill-yellow-400" />
          <path d={PATH_E2} className="fill-slate-900 dark:fill-white" />
          {/* Onda de choque fotónica en el punto rojo */}
          <rect
            x="491"
            y="163"
            width="39"
            height="39"
            rx="4"
            fill="none"
            stroke="#ff6b81"
            strokeOpacity="1"
            strokeWidth="2.2"
            style={{ transformOrigin: '510.5px 182.5px' }}
            className="exe-logo-shockwave animate-[cyberRedShockwave_3.8s_cubic-bezier(0.22,1,0.36,1)_infinite]"
          />
          <rect
            x="493"
            y="165"
            width="35"
            height="35"
            rx="3"
            stroke="none"
            style={{ transformOrigin: '510.5px 182.5px' }}
            className="fill-red-500 exe-logo-beam animate-[cyberRedPulse_3.8s_ease-in-out_infinite]"
          />
        </g>

        {/* CAPA 2A: HALO CROMÁTICO FINO (5.2px letras / 3.2px saltos) */}
        <g filter={`url(#${glowId})`} className="pointer-events-none">
          <path
            d={PATH_E1}
            pathLength={100}
            stroke={`url(#${laserId})`}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="exe-logo-beam animate-[laserHopE1_3.8s_linear_infinite]"
            style={{ strokeDasharray: '18 82', strokeDashoffset: 100 }}
          />
          <path
            d={JUMP_1}
            pathLength={100}
            stroke="#22d3ee"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="exe-logo-beam animate-[laserJump1_3.8s_ease-out_infinite]"
            style={{ strokeDasharray: '24 76', strokeDashoffset: 100 }}
          />
          <path
            d={PATH_X}
            pathLength={100}
            stroke={`url(#${laserXId})`}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="exe-logo-beam animate-[laserHopX_3.8s_linear_infinite]"
            style={{ strokeDasharray: '18 82', strokeDashoffset: 100 }}
          />
          <path
            d={JUMP_2}
            pathLength={100}
            stroke="#fde047"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="exe-logo-beam animate-[laserJump2_3.8s_ease-out_infinite]"
            style={{ strokeDasharray: '24 76', strokeDashoffset: 100 }}
          />
          <path
            d={PATH_E2}
            pathLength={100}
            stroke={`url(#${laserId})`}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="exe-logo-beam animate-[laserHopE2_3.8s_linear_infinite]"
            style={{ strokeDasharray: '18 82', strokeDashoffset: 100 }}
          />
          <path
            d={JUMP_3}
            pathLength={100}
            stroke="#fb7185"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="exe-logo-beam animate-[laserJump3_3.8s_ease-out_infinite]"
            style={{ strokeDasharray: '24 76', strokeDashoffset: 100 }}
          />
        </g>

        {/* CAPA 2B: FILAMENTO QUIRÚRGICO BLANCO (2.0px letras / 1.3px saltos, sin blur) */}
        <g className="pointer-events-none">
          <path
            d={PATH_E1}
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="2.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="exe-logo-beam animate-[laserHopE1_3.8s_linear_infinite]"
            style={{ strokeDasharray: '18 82', strokeDashoffset: 100 }}
          />
          <path
            d={JUMP_1}
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="1.3"
            strokeLinecap="round"
            className="exe-logo-beam animate-[laserJump1_3.8s_ease-out_infinite]"
            style={{ strokeDasharray: '24 76', strokeDashoffset: 100 }}
          />
          <path
            d={PATH_X}
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="2.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="exe-logo-beam animate-[laserHopX_3.8s_linear_infinite]"
            style={{ strokeDasharray: '18 82', strokeDashoffset: 100 }}
          />
          <path
            d={JUMP_2}
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="1.3"
            strokeLinecap="round"
            className="exe-logo-beam animate-[laserJump2_3.8s_ease-out_infinite]"
            style={{ strokeDasharray: '24 76', strokeDashoffset: 100 }}
          />
          <path
            d={PATH_E2}
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="2.0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="exe-logo-beam animate-[laserHopE2_3.8s_linear_infinite]"
            style={{ strokeDasharray: '18 82', strokeDashoffset: 100 }}
          />
          <path
            d={JUMP_3}
            pathLength={100}
            stroke="#ffffff"
            strokeWidth="1.3"
            strokeLinecap="round"
            className="exe-logo-beam animate-[laserJump3_3.8s_ease-out_infinite]"
            style={{ strokeDasharray: '24 76', strokeDashoffset: 100 }}
          />
        </g>
      </svg>
    </div>
  )
}

export default CyberNeonLogo
