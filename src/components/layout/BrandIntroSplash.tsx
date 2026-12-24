/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 *
 * BrandIntroSplash: Pantalla de pre-presentación del logo oficial de la marca.
 * Ejecuta una secuencia de bienvenida cinemática y tranquila, dando tiempo a que el DOM,
 * fuentes, WebGL y Navbar estabilicen sus colores sin saltos ni transiciones sucias.
 */
'use client'

import React, { useState, useEffect, useLayoutEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BrandLoader from './BrandLoader'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export default function BrandIntroSplash() {
  const [showSplash, setShowSplash] = useState(false)

  // Evalúa hash y sessionStorage tras el useInsertionEffect del router (pre-paint)
  // para evitar que el splash tape llegadas cross-route a /classic#contact.
  useIsomorphicLayoutEffect(() => {
    try {
      if (window.location.hash) {
        sessionStorage.setItem('exe_splash_seen', 'true')
        return
      }
      if (!sessionStorage.getItem('exe_splash_seen')) {
        sessionStorage.setItem('exe_splash_seen', 'true')
        setShowSplash(true)
      }
    } catch {
      // Storage might be restricted in private/sandbox mode
    }
  }, [])

  // guardrail-ok(useEffect): temporizador de cierre de splash inicial
  useEffect(() => {
    if (!showSplash) return

    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 450)

    return () => clearTimeout(timer)
  }, [showSplash])

  return (
    <AnimatePresence>
      {showSplash && (
        <motion.div
          key="brand-intro-splash-screen"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.015,
            filter: 'blur(8px)',
          }}
          transition={{
            duration: 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="fixed inset-0 z-99999 flex flex-col items-center justify-center bg-background dark:bg-[#070b16] select-none pointer-events-none transition-colors"
        >
          <BrandLoader size="lg" text="EXEPAGINASWEB" subtext="ARQUITECTURA DE SOFTWARE · 2026" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
