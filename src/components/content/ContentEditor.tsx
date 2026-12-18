/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Editor de contenidos para el demo del teatro.
 */
'use client'
import { useState, useCallback } from 'react'
import { TeatroContenido, useContenidoTeatro } from '@/lib/content-store'
import { Save, Image as ImageIcon, Text as TextIcon, Palette, CheckCircle } from 'lucide-react'

interface ContentEditorProps {
  contenido: TeatroContenido
  onSave: (c: TeatroContenido) => void
}
export function ContentEditor({ contenido, onSave }: ContentEditorProps) {
  const { guardar } = useContenidoTeatro()
  const [form, setForm] = useState<TeatroContenido>(contenido)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<Record<string, string>>({})
  const handleChange = useCallback(
    (k: keyof TeatroContenido, v: string) => setForm((p) => ({ ...p, [k]: v })),
    []
  )
  const handleImage = useCallback((k: 'logoPrincipal' | 'logoSecundario', file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      setForm((p) => ({ ...p, [k]: reader.result as string }))
      setPreviewUrl((p) => ({ ...p, [k]: URL.createObjectURL(file) }))
    }
    reader.readAsDataURL(file)
  }, [])
  const handleSave = useCallback(() => {
    setSaving(true)
    guardar(form)
    onSave(form)
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      setSaving(false)
    }, 1500)
  }, [form, guardar, onSave])
  return (
    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            Editor de Contenidos — Teatro
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Cambia textos y fotos. Los cambios se guardan en el navegador.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all disabled:opacity-50 ${saving || saved ? 'bg-emerald-500 text-white' : 'bg-zinc-900 dark:bg-zinc-800 text-white hover:bg-zinc-800 dark:hover:bg-zinc-700'}`}
        >
          {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'Guardado' : 'Guardar cambios'}</span>
        </button>
      </div>
      {saved && (
        <div className="mb-6 flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm">
          <CheckCircle className="w-4 h-4" /> Cambios guardados correctamente
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5 border border-gray-100 dark:border-gray-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
            <TextIcon className="w-3 h-3" /> Textos
          </h3>
          <div className="space-y-4">
            <Tf
              label="Nombre del teatro"
              k="nombre"
              v={form.nombre}
              on={(v) => handleChange('nombre', v)}
              ph="Ej: Teatro Colón"
            />
            <Tf
              label="Eslogan"
              k="eslogan"
              v={form.eslogan}
              on={(v) => handleChange('eslogan', v)}
              ph="Arte y cultura en escena"
            />
            <Ta
              label="Descripción"
              k="descripcion"
              v={form.descripcion}
              on={(v) => handleChange('descripcion', v)}
            />
            <Tf
              label="Teléfono"
              k="telefono"
              v={form.telefono}
              on={(v) => handleChange('telefono', v)}
              ph="+54 9 11 2345-6789"
            />
            <Tf
              label="Email"
              k="email"
              v={form.email}
              on={(v) => handleChange('email', v)}
              type="email"
              ph="contacto@teatro.demo"
            />
            <Tf
              label="Dirección"
              k="direccion"
              v={form.direccion}
              on={(v) => handleChange('direccion', v)}
              ph="Av. Corrientes 1234, CABA"
            />
            <Tf
              label="Horario"
              k="horario"
              v={form.horario}
              on={(v) => handleChange('horario', v)}
              ph="Lunes a Viernes 10:00 a 20:00 hs"
            />
          </div>
        </section>
        <section className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5 border border-gray-100 dark:border-gray-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
            <Palette className="w-3 h-3" /> Colores y Fotos
          </h3>
          <div className="space-y-5">
            <Cf
              label="Color primario"
              k="colorPrimario"
              v={form.colorPrimario}
              on={(v) => handleChange('colorPrimario', v)}
            />
            <Cf
              label="Color secundario"
              k="colorSecundario"
              v={form.colorSecundario}
              on={(v) => handleChange('colorSecundario', v)}
            />
            <If
              label="Logo principal"
              k="logoPrincipal"
              v={form.logoPrincipal}
              pu={previewUrl.logoPrincipal}
              on={(f) => handleImage('logoPrincipal', f)}
            />
            <If
              label="Logo secundario"
              k="logoSecundario"
              v={form.logoSecundario}
              pu={previewUrl.logoSecundario}
              on={(f) => handleImage('logoSecundario', f)}
            />
          </div>
        </section>
      </div>
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          ⚠️ Los datos se guardan en{' '}
          <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded">localStorage</code>. Al
          conectar Supabase, se persistirán en la base de datos real.
        </p>
      </div>
    </div>
  )
}
function Tf({
  label,
  k,
  v,
  on,
  ph,
  type = 'text',
}: {
  label: string
  k: keyof TeatroContenido
  v: string
  on: (s: string) => void
  ph?: string
  type?: string
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-300">{label}</label>
      <input
        type={type}
        value={v}
        onChange={(e) => on(e.target.value)}
        placeholder={ph}
        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
      />
    </div>
  )
}
function Ta({
  label,
  k,
  v,
  on,
}: {
  label: string
  k: keyof TeatroContenido
  v: string
  on: (s: string) => void
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-300">{label}</label>
      <textarea
        value={v}
        onChange={(e) => on(e.target.value)}
        rows={3}
        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none resize-none"
      />
    </div>
  )
}
function Cf({
  label,
  k,
  v,
  on,
}: {
  label: string
  k: keyof TeatroContenido
  v: string
  on: (s: string) => void
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-300">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={v}
          onChange={(e) => on(e.target.value)}
          className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
        />
        <input
          value={v}
          onChange={(e) => on(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-zinc-900 dark:text-white text-sm focus:ring-2 focus:ring-violet-500 outline-none"
        />
      </div>
      <div
        className="w-12 h-3 rounded-full border border-gray-300"
        style={{ backgroundColor: v }}
      />
    </div>
  )
}
function If({
  label,
  k,
  v,
  pu,
  on,
}: {
  label: string
  k: 'logoPrincipal' | 'logoSecundario'
  v: string
  pu: string | undefined
  on: (f: File) => void
}) {
  const hi = Boolean(v || pu)
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-300">{label}</label>
      <div className="relative group">
        <button
          type="button"
          onChange={(e: any) => on(e.target.files![0])}
          className="w-full h-32 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-all flex items-center justify-center gap-2"
        >
          <ImageIcon className="w-5 h-5 text-gray-400 group-hover:text-violet-500" />
          <span className="text-sm text-gray-600 dark:text-gray-300 group-hover:text-violet-600 dark:group-hover:text-violet-400 font-medium">
            {hi ? 'Cambiar imagen' : 'Subir imagen'}
          </span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e: any) => on(e.target.files![0])}
          />
        </button>
        {(v || pu) && (
          <button
            type="button"
            onClick={() => on(new File([''], '', { type: 'image/png' }))}
            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center hover:bg-red-600"
            title="Eliminar"
          >
            ×
          </button>
        )}
      </div>
      {pu && (
        <div className="mt-2">
          <img
            src={pu}
            alt="preview"
            className="w-24 h-24 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
          />
        </div>
      )}
    </div>
  )
}
