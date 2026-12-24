/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * ExeFeatureList: Lista interactiva de prestaciones con identidad geométrica propia
 * (nodo chaflanado 45° ADN HudButton, guion óptico expansivo, destello diagonal,
 * filamento láser 1px y micro-tag contextual al hover).
 */
'use client'

import React, { useRef } from 'react'
import { useInView } from 'framer-motion'

export interface ExeFeatureEntry {
  key: string
  label: string
  included?: boolean
}

export interface ExeFeatureListProps {
  items: readonly ExeFeatureEntry[]
  tone: 'cyan' | 'magenta'
  className?: string
  includedTag?: string
  excludedTag?: string
}

export default function ExeFeatureList({
  items,
  tone,
  className = '',
  includedTag = 'OK',
  excludedTag = 'EN TIENDA',
}: Readonly<ExeFeatureListProps>) {
  const listRef = useRef<HTMLUListElement>(null)
  const isInView = useInView(listRef, { once: true, amount: 0.15 })
  const toneClass = tone === 'magenta' ? 'fx-exe-feat--magenta' : 'fx-exe-feat--cyan'

  return (
    <ul
      ref={listRef}
      data-revealed={isInView ? 'true' : 'false'}
      className={`space-y-1 ${className}`}
    >
      {items.map((item, idx) => {
        const isIncluded = item.included !== false
        const stateClass = isIncluded ? 'fx-exe-feat--included' : 'fx-exe-feat--excluded'

        return (
          <li
            key={item.key}
            style={{ ['--feat-idx' as string]: idx }}
            className={`fx-exe-feat ${toneClass} ${stateClass}`}
          >
            <span className="fx-exe-node-wrap" aria-hidden="true">
              <span className="fx-exe-node">
                {isIncluded ? (
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.2 8.4L6.4 11.6L12.8 4.8"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </span>
            </span>

            <span className="fx-exe-connector" aria-hidden="true" />

            <span className="fx-exe-label">{item.label}</span>

            <span className="fx-exe-tag hidden sm:inline-flex" aria-hidden="true">
              {isIncluded && <span className="fx-exe-tag-dot" />}
              <span>{isIncluded ? includedTag : excludedTag}</span>
            </span>

            {isIncluded && <span className="fx-exe-laser" aria-hidden="true" />}
          </li>
        )
      })}
    </ul>
  )
}
