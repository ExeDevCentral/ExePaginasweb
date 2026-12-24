/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 *
 * Quote3DCanvas: Poliedros arquitectónicos ultra-nítidos con EdgesGeometry,
 * núcleo translúcido, nodos luminosos circulares en vértices, paleta reactiva
 * a tema light/dark, parallax sutil y pausa en tab oculta / reduced-motion.
 */
'use client'

import React, { useRef, useEffect } from 'react'
import * as THREE from 'three'

function createDotTexture(): THREE.CanvasTexture | null {
  const size = 64
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.85)')
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.18)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

function getPalette(isDark: boolean) {
  if (isDark) {
    return {
      colors: [0x38bdf8, 0x34d399, 0xe879f9],
      edgeOpacity: 0.3,
      nodeOpacity: 0.72,
      coreOpacity: 0.032,
    }
  }
  return {
    colors: [0x0284c7, 0x059669, 0x7c3aed],
    edgeOpacity: 0.27,
    nodeOpacity: 0.56,
    coreOpacity: 0.025,
  }
}

interface FloatingBody {
  pivot: THREE.Group
  speedX: number
  speedY: number
  speedZ: number
  floatAmp: number
  floatFreq: number
  baseY: number
  phase: number
  colorIdx: number
}

export default function Quote3DCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // guardrail-ok(useEffect): inicializa escena WebGL Three.js, listeners de tema/visibilidad/resize y libera buffers al desmontar
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let width = window.innerWidth
    let height = window.innerHeight

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 0, 10.5)

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
      renderer.setSize(width, height, false)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    } catch {
      return
    }

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    const disposables: { dispose: () => void }[] = []
    const lineMaterials: { mat: THREE.LineBasicMaterial; colorIdx: number }[] = []
    const pointMaterials: { mat: THREE.PointsMaterial; colorIdx: number }[] = []
    const coreMaterials: { mat: THREE.MeshBasicMaterial; colorIdx: number }[] = []

    const dotTexture = createDotTexture()
    if (dotTexture) disposables.push(dotTexture)

    let isDark = document.documentElement.classList.contains('dark')
    let palette = getPalette(isDark)

    const placements: readonly [number, number, number, number, number][] = [
      [-6.8, 3.0, -5.8, 0.92, 0],
      [6.9, 2.7, -6.5, 0.88, 1],
      [-5.6, -3.1, -7.2, 0.78, 2],
      [5.9, -2.8, -5.6, 0.96, 0],
      [-0.4, 4.1, -8.4, 0.82, 1],
      [0.8, -4.0, -8.1, 0.76, 2],
      [-8.4, -0.4, -7.9, 0.68, 2],
      [8.2, 0.2, -7.6, 0.72, 1],
      [-2.8, 1.3, -9.8, 0.62, 0],
      [3.1, -1.1, -9.4, 0.66, 2],
    ]

    const bodies: FloatingBody[] = []

    placements.forEach(([px, py, pz, scale, colorIdx], i) => {
      const shapeType = i % 4
      let geo: THREE.BufferGeometry
      if (shapeType === 0) geo = new THREE.IcosahedronGeometry(1, 0)
      else if (shapeType === 1) geo = new THREE.OctahedronGeometry(1, 0)
      else if (shapeType === 2) geo = new THREE.DodecahedronGeometry(1, 0)
      else geo = new THREE.BoxGeometry(1.18, 1.18, 1.18)

      const edgesGeo = new THREE.EdgesGeometry(geo, 15)
      const edgeMat = new THREE.LineBasicMaterial({
        color: palette.colors[colorIdx] ?? 0x0284c7,
        transparent: true,
        opacity: palette.edgeOpacity,
      })

      const coreMat = new THREE.MeshBasicMaterial({
        color: palette.colors[colorIdx] ?? 0x0284c7,
        transparent: true,
        opacity: palette.coreOpacity,
        side: THREE.DoubleSide,
        depthWrite: false,
      })

      const pointsMat = new THREE.PointsMaterial({
        color: palette.colors[colorIdx] ?? 0x0284c7,
        map: dotTexture ?? null,
        size: 0.16,
        transparent: true,
        opacity: palette.nodeOpacity,
        depthWrite: false,
        sizeAttenuation: true,
      })

      const pivot = new THREE.Group()
      pivot.position.set(px, py, pz)
      pivot.scale.setScalar(scale)
      pivot.rotation.set(i * 0.6, i * 0.9, i * 0.35)

      pivot.add(new THREE.Mesh(geo, coreMat))
      pivot.add(new THREE.LineSegments(edgesGeo, edgeMat))
      pivot.add(new THREE.Points(geo, pointsMat))

      rootGroup.add(pivot)

      lineMaterials.push({ mat: edgeMat, colorIdx })
      coreMaterials.push({ mat: coreMat, colorIdx })
      pointMaterials.push({ mat: pointsMat, colorIdx })
      disposables.push(geo, edgesGeo, edgeMat, coreMat, pointsMat)

      bodies.push({
        pivot,
        speedX: (i % 2 === 0 ? 1 : -1) * (0.045 + (i % 3) * 0.018),
        speedY: (i % 3 === 0 ? -1 : 1) * (0.06 + (i % 4) * 0.014),
        speedZ: (i % 2 === 0 ? -1 : 1) * 0.015,
        floatAmp: 0.14 + (i % 3) * 0.05,
        floatFreq: 0.35 + (i % 4) * 0.09,
        baseY: py,
        phase: i * 1.15,
        colorIdx,
      })
    })

    const applyThemePalette = () => {
      isDark = document.documentElement.classList.contains('dark')
      palette = getPalette(isDark)
      for (const item of lineMaterials) {
        item.mat.color.setHex(palette.colors[item.colorIdx] ?? 0x0284c7)
        item.mat.opacity = palette.edgeOpacity
      }
      for (const item of coreMaterials) {
        item.mat.color.setHex(palette.colors[item.colorIdx] ?? 0x0284c7)
        item.mat.opacity = palette.coreOpacity
      }
      for (const item of pointMaterials) {
        item.mat.color.setHex(palette.colors[item.colorIdx] ?? 0x0284c7)
        item.mat.opacity = palette.nodeOpacity
      }
    }

    const themeObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            applyThemePalette()
            if (reducedMotion) renderer?.render(scene, camera)
          })
        : null
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    const pointerTarget = { x: 0, y: 0 }
    const pointerCurrent = { x: 0, y: 0 }

    const handlePointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / Math.max(1, width) - 0.5) * 0.7
      pointerTarget.y = (e.clientY / Math.max(1, height) - 0.5) * 0.45
    }

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer?.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer?.setSize(width, height, false)
      if (reducedMotion) renderer?.render(scene, camera)
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.addEventListener('resize', handleResize, { passive: true })
    if (!reducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true })
    }

    let animId: number | null = null
    const startTime = performance.now()

    const renderFrame = (elapsedSec: number) => {
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.04
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.04

      rootGroup.rotation.y = elapsedSec * 0.018 + pointerCurrent.x * 0.14
      rootGroup.rotation.x = Math.sin(elapsedSec * 0.014) * 0.03 + pointerCurrent.y * 0.1

      for (const body of bodies) {
        body.pivot.rotation.x = body.phase + elapsedSec * body.speedX
        body.pivot.rotation.y = body.phase * 1.2 + elapsedSec * body.speedY
        body.pivot.rotation.z = elapsedSec * body.speedZ
        body.pivot.position.y =
          body.baseY + Math.sin(elapsedSec * body.floatFreq + body.phase) * body.floatAmp
      }

      renderer?.render(scene, camera)
    }

    const tick = () => {
      if (document.hidden) {
        animId = null
        return
      }
      animId = requestAnimationFrame(tick)
      renderFrame((performance.now() - startTime) * 0.001)
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animId !== null) {
          cancelAnimationFrame(animId)
          animId = null
        }
      } else if (!reducedMotion && animId === null) {
        tick()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    if (reducedMotion) {
      renderFrame(0)
    } else {
      tick()
    }

    return () => {
      if (animId !== null) cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      themeObserver?.disconnect()
      for (const d of disposables) d.dispose()
      renderer?.dispose()
    }
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-1 opacity-75">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  )
}
