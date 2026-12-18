/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Preview del sitio del teatro con los contenidos editables.
 */
'use client'
import { useState } from 'react'
import Image from 'next/image'
import { TeatroContenido } from '@/lib/content-store'
import { Image as ImageIcon, Phone, Mail, MapPin, Clock } from 'lucide-react'

interface ContentPreviewProps {
  contenido: TeatroContenido
}
export function ContentPreview({ contenido }: ContentPreviewProps) {
  const [errorImg, setErrorImg] = useState<Record<string, boolean>>({})
  const onImgError = (key: string) => setErrorImg((p) => ({ ...p, [key]: true }))
  const ImgFallback = ({ key }: { key: string }) => (
    <div className="w-full h-full flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-100">
      <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
      <p className="text-xs text-gray-500 font-medium">Sin imagen</p>
    </div>
  )
  const Img = ({
    src,
    key,
    alt,
    ...props
  }: { src: string; key: string; alt?: string } & Omit<
    React.ComponentPropsWithRef<typeof Image>,
    'alt'
  >) => {
    if (!src) return <ImgFallback key={key} />
    return (
      <Image
        src={src}
        alt={alt ?? key}
        className={`w-full h-full object-cover rounded-lg ${errorImg[key] ? 'opacity-0' : 'opacity-100 transition-opacity duration-300'}`}
        onError={() => onImgError(key)}
        {...props}
      />
    )
  }
  return (
    <div className="flex-1 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white min-h-screen p-6 lg:p-12">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs font-semibold text-gray-600 dark:text-gray-300 mb-4">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> PREVIEW PÚBLICO —
          Teatro Demo
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-900 dark:text-white">
          {contenido.nombre}
        </h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400 italic">{contenido.eslogan}</p>
      </header>
      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 relative group">
          <div
            className="relative aspect-video rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-xl"
            style={{ backgroundColor: contenido.colorPrimario + '15' }}
          >
            {contenido.logoPrincipal ? (
              <Img
                src={contenido.logoPrincipal}
                key="principal"
                fill
                className="object-contain object-center p-4"
                sizes="(max-width: 768px) 100vw, 80vw"
              />
            ) : (
              <ImgFallback key="principal" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end p-6">
              <div className="text-white">
                <h2 className="text-2xl font-bold">{contenido.nombre}</h2>
                <p className="text-sm text-gray-200">{contenido.eslogan}</p>
              </div>
            </div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-300 leading-relaxed">
            {contenido.descripcion}
          </p>
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="relative aspect-square rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-lg">
            {contenido.logoSecundario ? (
              <Img
                src={contenido.logoSecundario}
                key="secundario"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 200px"
              />
            ) : (
              <ImgFallback key="secundario" />
            )}
          </div>
          <div className="space-y-4">
            <ContactItem
              icon={<Phone className="w-5 h-5" />}
              label="Teléfono"
              value={contenido.telefono}
            />
            <ContactItem
              icon={<Mail className="w-5 h-5" />}
              label="Email"
              value={contenido.email}
            />
            <ContactItem
              icon={<MapPin className="w-5 h-5" />}
              label="Dirección"
              value={contenido.direccion}
            />
            <ContactItem
              icon={<Clock className="w-5 h-5" />}
              label="Horario"
              value={contenido.horario}
            />
          </div>
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-3">
              Colores de marca
            </h3>
            <div className="flex gap-3">
              <ColorSwatch color={contenido.colorPrimario} label="Primario" />
              <ColorSwatch color={contenido.colorSecundario} label="Secundario" />
            </div>
          </div>
        </div>
      </main>
      <footer className="mt-12 border-t border-gray-200 dark:border-gray-800 pt-8 flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          © 2025 {contenido.nombre}. Sistema de contenidos editable — Demo ExePaginasWeb.
        </p>
      </footer>
    </div>
  )
}
function ContactItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-sm text-zinc-900 dark:text-white">{value}</p>
      </div>
    </div>
  )
}
function ColorSwatch({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="w-8 h-8 rounded-full border border-gray-300"
        style={{ backgroundColor: color }}
      />
      <span className="text-[10px] text-gray-500 dark:text-gray-400">{label}</span>
    </div>
  )
}
