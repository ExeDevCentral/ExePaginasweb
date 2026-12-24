import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  cancelActiveAnchorScroll,
  NAVBAR_SCROLL_OFFSET,
  resetScrollToTop,
  scrollToAnchorWithSettle,
  setGlobalLenis,
  smoothScrollTo,
} from '../../src/components/shared/scrollUtils'
import type Lenis from 'lenis'

const read = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf-8')

describe('smoothScrollTo navigation utility', () => {
  const originalWindow = globalThis.window
  const originalDocument = globalThis.document

  beforeEach(() => {
    vi.restoreAllMocks()
    cancelActiveAnchorScroll()
    setGlobalLenis(null)
  })

  afterEach(() => {
    cancelActiveAnchorScroll()
    vi.useRealTimers()
    globalThis.window = originalWindow
    globalThis.document = originalDocument
  })

  it('debe delegar a Lenis la posicion absoluta calculada cuando esta disponible', () => {
    const mockScrollTo = vi.fn()
    setGlobalLenis({ scrollTo: mockScrollTo } as unknown as Lenis)

    const fakeEl = {
      id: 'contact',
      getBoundingClientRect: () => ({ top: 500, bottom: 600, height: 100 }),
    } as unknown as HTMLElement
    globalThis.window = {
      location: { href: '' },
      scrollY: 100,
      scrollTo: vi.fn(),
    } as unknown as Window & typeof globalThis
    globalThis.document = {
      querySelector: vi.fn((sel: string) => (sel === '#contact' ? fakeEl : null)),
    } as unknown as Document

    smoothScrollTo('#contact', -88)

    expect(mockScrollTo).toHaveBeenCalledWith(512, {
      duration: 0.85,
    })
  })

  it('debe usar fallback window.scrollTo suave con offset exacto si Lenis es null', () => {
    setGlobalLenis(null)
    const windowScrollToMock = vi.fn()

    const fakeEl = {
      id: 'soluciones',
      getBoundingClientRect: () => ({ top: 500, bottom: 600 }),
    } as unknown as HTMLElement

    globalThis.window = {
      location: { href: '' },
      scrollY: 100,
      scrollTo: windowScrollToMock,
    } as unknown as Window & typeof globalThis
    globalThis.document = {
      querySelector: vi.fn((sel: string) => (sel === '#soluciones' ? fakeEl : null)),
    } as unknown as Document

    smoothScrollTo('#soluciones', -88)

    // top = 500 (rect.top) + 100 (scrollY) + (-88) = 512
    expect(windowScrollToMock).toHaveBeenCalledWith({
      top: 512,
      behavior: 'smooth',
    })
  })
})

describe('scrollToAnchorWithSettle & resetScrollToTop', () => {
  const originalWindow = globalThis.window
  const originalDocument = globalThis.document

  beforeEach(() => {
    vi.useFakeTimers()
    cancelActiveAnchorScroll()
    setGlobalLenis(null)
  })

  afterEach(() => {
    cancelActiveAnchorScroll()
    vi.useRealTimers()
    globalThis.window = originalWindow
    globalThis.document = originalDocument
  })

  it('resuelve el [data-anchor] visible, aplica offset -92 y reconverge si el layout se desplaza > 16px', () => {
    let visibleTop = 900
    const hiddenEl = {
      getBoundingClientRect: () => ({ top: 0, bottom: 0, height: 0 }),
    } as unknown as HTMLElement
    const visibleEl = {
      getBoundingClientRect: () => ({ top: visibleTop, bottom: visibleTop + 400, height: 400 }),
    } as unknown as HTMLElement

    const mockScrollTo = vi.fn((_target: number, opts?: { onComplete?: () => void }) => {
      if (opts?.onComplete) {
        visibleTop = 140 // drift: |140 + (-92)| = 48 > 16px
        opts.onComplete()
      }
    })
    setGlobalLenis({ scrollTo: mockScrollTo } as unknown as Lenis)

    globalThis.window = {
      location: { href: '' },
      scrollY: 100,
      innerHeight: 900,
      scrollTo: vi.fn(),
      requestAnimationFrame: (cb: FrameRequestCallback) => {
        cb(0)
        return 1
      },
      cancelAnimationFrame: vi.fn(),
    } as unknown as Window & typeof globalThis

    const querySelectorAllMock = vi.fn((sel: string) =>
      sel.includes('[data-anchor="canchas"]') ? [hiddenEl, visibleEl] : []
    )
    globalThis.document = {
      documentElement: { scrollHeight: 4000 },
      querySelector: vi.fn(() => hiddenEl),
      querySelectorAll: querySelectorAllMock,
    } as unknown as Document

    scrollToAnchorWithSettle('#canchas', { offset: NAVBAR_SCROLL_OFFSET })
    vi.advanceTimersByTime(40)

    expect(querySelectorAllMock).toHaveBeenCalledWith('[id="canchas"], [data-anchor="canchas"]')
    expect(mockScrollTo).toHaveBeenCalledTimes(1)
    expect(mockScrollTo.mock.calls[0]?.[0]).toBe(900 + 100 + NAVBAR_SCROLL_OFFSET)

    vi.advanceTimersByTime(80)
    expect(mockScrollTo).toHaveBeenCalledTimes(2)
    expect(mockScrollTo.mock.calls[1]?.[0]).toBe(140 + 100 + NAVBAR_SCROLL_OFFSET)
    expect(mockScrollTo.mock.calls[1]?.[1]).toEqual({
      duration: 0.45,
      onComplete: expect.any(Function),
    })
  })

  it('cancela el reintento activo y detiene el scroll en curso al llamar cancelActiveAnchorScroll', () => {
    const mockScrollTo = vi.fn()
    const mockStop = vi.fn()
    const mockStart = vi.fn()
    setGlobalLenis({
      scrollTo: mockScrollTo,
      stop: mockStop,
      start: mockStart,
    } as unknown as Lenis)

    let targetAvailable = false
    const lateEl = {
      getBoundingClientRect: () => ({ top: 400, bottom: 800, height: 400 }),
    } as unknown as HTMLElement
    const querySelectorMock = vi.fn(() => (targetAvailable ? lateEl : null))

    globalThis.window = {
      location: { href: '' },
      scrollY: 0,
      innerHeight: 900,
      scrollTo: vi.fn(),
    } as unknown as Window & typeof globalThis
    globalThis.document = {
      documentElement: { scrollHeight: 2000 },
      querySelector: querySelectorMock,
      querySelectorAll: vi.fn(() => []),
    } as unknown as Document

    scrollToAnchorWithSettle('#contact')
    vi.advanceTimersByTime(40)
    const callsBeforeCancel = querySelectorMock.mock.calls.length
    expect(callsBeforeCancel).toBe(1)

    targetAvailable = true
    cancelActiveAnchorScroll()
    vi.advanceTimersByTime(3000)

    expect(querySelectorMock).toHaveBeenCalledTimes(callsBeforeCancel)
    expect(mockScrollTo).not.toHaveBeenCalled()

    // Si el scroll ya comenzó, cancelActiveAnchorScroll detiene Lenis inmediatamente
    scrollToAnchorWithSettle('#contact')
    vi.advanceTimersByTime(40)
    expect(mockScrollTo).toHaveBeenCalledTimes(1)
    cancelActiveAnchorScroll()
    expect(mockStop).toHaveBeenCalledTimes(1)
    expect(mockStart).toHaveBeenCalledTimes(1)
  })

  it('resetScrollToTop cancela el anchor scroll activo y resetea Lenis con immediate y force', () => {
    const windowScrollTo = vi.fn()
    const lenisScrollTo = vi.fn()
    setGlobalLenis({ scrollTo: lenisScrollTo } as unknown as Lenis)

    globalThis.window = {
      location: { href: '' },
      scrollY: 500,
      innerHeight: 900,
      scrollTo: windowScrollTo,
    } as unknown as Window & typeof globalThis
    globalThis.document = {
      documentElement: { scrollHeight: 2000 },
      querySelector: vi.fn(() => null),
      querySelectorAll: vi.fn(() => []),
    } as unknown as Document

    scrollToAnchorWithSettle('#contact')
    resetScrollToTop()
    vi.advanceTimersByTime(3000)

    expect(windowScrollTo).toHaveBeenCalledWith(0, 0)
    expect(lenisScrollTo).toHaveBeenCalledTimes(1)
    expect(lenisScrollTo).toHaveBeenCalledWith(0, { immediate: true, force: true })
  })

  it('con immediate:true posiciona sincronicamente en 0ms sin animar desde Inicio', () => {
    let contactTop = 3800
    const contactEl = {
      getBoundingClientRect: () => ({ top: contactTop, bottom: contactTop + 600, height: 600 }),
    } as unknown as HTMLElement

    const windowScrollTo = vi.fn((_x: number, y: number) => {
      contactTop = 3800 - y
    })
    const lenisScrollTo = vi.fn()
    setGlobalLenis({ scrollTo: lenisScrollTo } as unknown as Lenis)

    globalThis.window = {
      location: { href: '' },
      scrollY: 0,
      innerHeight: 900,
      scrollTo: windowScrollTo,
    } as unknown as Window & typeof globalThis
    globalThis.document = {
      documentElement: { scrollHeight: 5000 },
      querySelector: vi.fn(() => contactEl),
      querySelectorAll: vi.fn(() => [contactEl]),
    } as unknown as Document

    scrollToAnchorWithSettle('#contact', { offset: NAVBAR_SCROLL_OFFSET, immediate: true })

    // Sincronico en el primer tick (0ms, sin esperar 30ms ni animar duration 0.85s)
    expect(windowScrollTo).toHaveBeenCalledTimes(1)
    expect(windowScrollTo).toHaveBeenCalledWith(0, 3800 + NAVBAR_SCROLL_OFFSET)
    expect(lenisScrollTo).toHaveBeenCalledTimes(1)
    expect(lenisScrollTo).toHaveBeenCalledWith(3800 + NAVBAR_SCROLL_OFFSET, {
      immediate: true,
      force: true,
    })

    // Verifica que el settle silencioso no vuelve a llamar si ya esta alineado
    vi.advanceTimersByTime(120)
    expect(windowScrollTo).toHaveBeenCalledTimes(1)
  })
})

describe('Scroll, anchor & view-transition regression guards', () => {
  it('DesktopLandingView no usa content-visibility:auto que desalinea anclas', () => {
    expect(read('src/components/landing/DesktopLandingView.tsx')).not.toContain(
      'content-visibility:auto'
    )
  })

  it('Products expone marcadores data-anchor sin scrollIntoView brusco', () => {
    const content = read('src/components/Products/Products.tsx')
    expect(content).toContain('data-anchor={anchorSlug}')
    expect(content).not.toContain('scrollIntoView')
  })

  it('MegaPanel usa preventScroll al restaurar foco y dispara hashchange', () => {
    const content = read('src/components/layout/LiquidIsland/MegaPanel.tsx')
    expect(content).toContain('focus({ preventScroll: true })')
    expect(content).toContain("window.dispatchEvent(new Event('hashchange'))")
  })

  it('app/template.tsx envuelve rutas con React ViewTransition', () => {
    const content = read('app/template.tsx')
    expect(content).toContain('ViewTransition')
    expect(content).toContain('enter="page-enter"')
    expect(content).toContain('exit="page-exit"')
  })

  it('app/providers.tsx monta ScrollProvider de forma global fuera de isIsolatedFace', () => {
    const content = read('app/providers.tsx')
    const scrollIdx = content.indexOf('<ScrollProvider>')
    const isolatedIdx = content.indexOf('isIsolatedFace ?')
    expect(scrollIdx).toBeGreaterThan(-1)
    expect(isolatedIdx).toBeGreaterThan(scrollIdx)
  })
})
