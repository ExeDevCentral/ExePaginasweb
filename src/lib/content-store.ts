/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Sistema de contenidos editables en localStorage (demo sin backend).
 * Permite mostrarle al cliente cómo funcionaría un dashboard de edición
 * de textos y fotos antes de conectar Supabase.
 */

export interface TeatroContenido {
  id: string
  nombre: string
  eslogan: string
  descripcion: string
  logoPrincipal: string // URL o data URI de la imagen
  logoSecundario: string // URL o data URI de la imagen
  colorPrimario: string
  colorSecundario: string
  telefono: string
  email: string
  direccion: string
  horario: string
  updatedAt: string
}

const STORAGE_KEY = 'exe_teatro_contenido_v1'

const VALOR_POR_DEFECTO: TeatroContenido = {
  id: 'teatro-01',
  nombre: 'Teatro Colón Demo',
  eslogan: 'Arte y cultura en escena',
  descripcion:
    'Bienvenidos al Teatro Colón, un espacio dedicado a las artes escénicas con más de 100 años de historia.',
  logoPrincipal: '',
  logoSecundario: '',
  colorPrimario: '#7C3AED',
  colorSecundario: '#0EA5E9',
  telefono: '+54 9 11 2345-6789',
  email: 'contacto@teatrolon.demo',
  direccion: 'Av. Corrientes 1234, CABA',
  horario: 'Lunes a Viernes 10:00 a 20:00 hs',
  updatedAt: new Date().toISOString(),
}

function leer(): TeatroContenido {
  if (typeof window === 'undefined') return VALOR_POR_DEFECTO
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return VALOR_POR_DEFECTO
    const parseado = JSON.parse(raw) as Partial<TeatroContenido>
    return { ...VALOR_POR_DEFECTO, ...parseado, updatedAt: new Date().toISOString() }
  } catch {
    return VALOR_POR_DEFECTO
  }
}

function guardar(contenido: TeatroContenido): void {
  if (typeof window === 'undefined') return
  try {
    const aGuardar = { ...contenido, updatedAt: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(aGuardar))
    window.dispatchEvent(new CustomEvent('exe-contenido-cambiado', { detail: aGuardar }))
  } catch {
    // localStorage puede fallar en modo privado o cuota excedida
  }
}

export function useContenidoTeatro() {
  return { leer, guardar, VALOR_POR_DEFECTO }
}
