/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * DeferredChatWidget — Lazy wrapper para AIChatWidget
 * Carga el motor completo de AI (@ai-sdk/react + ai) bajo demanda para
 * reducir hasta 150 KiB del bundle crítico inicial de la página.
 */
'use client'

import React, { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

const FullAIChatWidget = dynamic(() => import('./AIChatWidget'), {
  ssr: false,
})

export default function DeferredChatWidget() {
  const [shouldLoad, setShouldLoad] = useState(false)
  const [openOnLoad, setOpenOnLoad] = useState(false)

  // Escucha solicitudes desde MobileBottomNav para abrir el chat IA sin mostrar FAB superpuesto en móvil
  // guardrail-ok(useEffect): listen for external open-chat event
  useEffect(() => {
    const handleOpenRequest = () => {
      setOpenOnLoad(true)
      setShouldLoad(true)
    }
    window.addEventListener('exe:open-ai-chat', handleOpenRequest)
    return () => window.removeEventListener('exe:open-ai-chat', handleOpenRequest)
  }, [])

  // En celulares no forzamos la carga del motor de IA hasta que el usuario interactúe
  // Esto elimina 3 tareas largas de ~75ms y 150 KiB de descarga en redes móviles
  if (shouldLoad) {
    return <FullAIChatWidget initialOpenChat={openOnLoad} />
  }

  return null
}
