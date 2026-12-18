'use client'

import { useState, useEffect } from 'react'
import { TeatroContenido, useContenidoTeatro } from '@/lib/content-store'
import { ContentPreview } from '@/components/content/ContentPreview'
import { ContentEditor } from '@/components/content/ContentEditor'
import { Layout } from 'lucide-react'

export function DemoContenidosClient() {
  const { leer, guardar } = useContenidoTeatro()
  const [contenido, setContenido] = useState<TeatroContenido | null>(null)

  // guardrail-ok(useEffect): sync demo content from localStorage and window custom event listener
  useEffect(() => {
    const c = leer()
    setContenido(c)
    const handleContenidoCambiado = (e: Event) => {
      const customEvent = e as CustomEvent<TeatroContenido>
      setContenido(customEvent.detail)
    }
    window.addEventListener('exe-contenido-cambiado', handleContenidoCambiado)
    return () => window.removeEventListener('exe-contenido-cambiado', handleContenidoCambiado)
  }, [leer])

  if (!contenido) return null

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-zinc-950/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Layout className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <span className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
              Demo Teatro
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-sm text-gray-600 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
            >
              Ver sitio público
            </a>
            <a href="/" className="text-sm font-medium text-violet-600 dark:text-violet-400">
              ← Volver al sitio
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 min-h-[70vh]">
          <aside className="lg:w-1/3 shrink-0">
            <ContentEditor
              contenido={contenido}
              onSave={(c) => {
                setContenido(c)
                guardar(c)
              }}
            />
          </aside>
          <main className="flex-1">
            <ContentPreview contenido={contenido} />
          </main>
        </div>
      </div>

      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-zinc-950/50 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Sistema de contenidos editable — Demo ExeSistemasWEB</span>
          <span>Sin backend · localStorage · Listo para conectar Supabase</span>
        </div>
      </footer>
    </div>
  )
}
