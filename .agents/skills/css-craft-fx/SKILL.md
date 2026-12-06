---
name: css-craft-fx
description: Linear / Vercel / Rauno / Stripe senior design engineering CSS surface system & micro-interaction primitives (Motion Tokens, Hairline Gradient Borders, Inner Highlights, Global SVG Noise, Static Ambient Glow, Masked Dot Grids, SpotlightCard, BorderBeam, DecodeText, BlurText, Magnetic). Use when elevating visual craft, CSS surfaces, and restrained motion details without rewriting layouts.
---

# CSS Craft & Restrained FX System (Linear / Vercel / Rauno / Stripe)

Restraint extremo: el lujo está en el detalle, no en la cantidad. Un solo "momento wow" por viewport; todo lo demás acompaña en segundo plano.

## 1. Fuente Única de Motion Tokens (`src/lib/motion.ts`)
Prohibido dispersar valores mágicos fuera de `src/lib/motion.ts`:
- `ease.out`: `cubic-bezier(0.22, 1, 0.36, 1)` (`[0.22, 1, 0.36, 1]`)
- `ease.inOut`: `cubic-bezier(0.65, 0, 0.35, 1)` (`[0.65, 0, 0.35, 1]`)
- `spring.soft`: `{ stiffness: 120, damping: 20 }`
- `spring.snappy`: `{ stiffness: 300, damping: 30 }`
- `spring.magnetic`: `{ stiffness: 150, damping: 15, mass: 0.1 }`
- `duration`: `reveal` `0.6–0.9s` | `hover` `0.15–0.25s` | `beam` `6–10s` | `ambient` `8–20s`
- `stagger`: `0.04–0.08s` | `blur.max`: `10px` (mobile `6px`)

## 2. Sistema de Superficies CSS (`src/styles/fx-surfaces.css`)
1. **Hairline gradient border (`.fx-hairline`)**: borde 1px con `linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.02))` vía `mask-composite: exclude`.
2. **Inner highlight (`.fx-inner-highlight`)**: `box-shadow: inset 0 1px 0 rgba(255,255,255,.06)`.
3. **Noise/grain (`.fx-noise-global`)**: overlay SVG `feTurbulence` inline (data URI), `opacity: 0.03–0.05`, `mix-blend-mode: overlay`, `pointer-events: none`, `fixed`, **1 sola instancia global**.
4. **Ambient glow (`.fx-ambient-glow`)**: `radial-gradient` estático detrás de secciones clave, `opacity <= 0.15`. Prohibido animar `filter: blur()`.
5. **Dot/grid pattern (`.fx-dot-grid`)**: disuelto suavemente en los bordes con `mask-image: radial-gradient(...)`.
6. **Tipografía de datos**: `tabular-nums`, `letter-spacing: -0.02em` en headings, `text-wrap: balance`, `-webkit-font-smoothing: antialiased`.

## 3. Componentes Quirúrgicos (`src/components/fx/`)
1. **`<SpotlightCard>`**: sigue el cursor actualizando `--fx-x` / `--fx-y` con `style.setProperty` (cero `useState`), iluminando tanto el interior radial como el hairline border de 1px. Hover: `translateY(-2px)` en `200ms`.
2. **`<BorderBeam>`**: haz de luz de 1px con `@property --fx-angle` (`<angle>`) + `conic-gradient` animado (`6–10s`). **Estrictamente en 1 solo elemento focal del hero por viewport**.
3. **`<DecodeText>`**: scramble controlado izquierda→derecha (`20–30ms/tick`, charset acotado, máx `600ms`). **Solo en labels/eyebrows cortos, nunca en párrafos**; siempre con `aria-label` final y span visual `aria-hidden`.
4. **`<BlurText>`**: reveal palabra por palabra (`blur 8→0` [mobile `6→0`], `y 12→0`, stagger `0.05s`).
5. **`<Magnetic>`**: atracción sutil en CTAs primarios (radio ~80px, desplazamiento máx 8px, `spring.magnetic` en rAF con **sub-stepping de 8 pasos/frame** para estabilidad numérica estricta con `mass: 0.1` + clamp de seguridad, desactivado en punteros táctiles y `prefers-reduced-motion`).
6. **`<NoiseOverlay>`**: 1 instancia global en el layout raíz.

## 4. Guardrails
- Cero librerías de animación extra ni Three.js salvo pedido explícito.
- Respeto estricto a `@media (prefers-reduced-motion: reduce)`.
- Prohibido saturar: no combinar `<BorderBeam>` en múltiples cards ni `<DecodeText>` en cuerpos de texto.
