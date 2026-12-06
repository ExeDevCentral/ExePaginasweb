# Agent Evals & Lessons Learned Ledger

Registro vivo de errores detectados por agentes (`builder`, `auditor`, `verifier`, `evaluator`).
**Regla de oro:** Si un patrón de error ocurre 2 veces, se promueve automáticamente a un guardrail físico en `scripts/audit-guardrails.mjs` o `eslint.config.js`.

## Invariantes Base Promovidos a Guardrails Físicos

| Regla | Mecanismo | Estado |
| :--- | :--- | :--- |
| Prohibido `@ts-ignore` / `@ts-nocheck` | `scripts/audit-guardrails.mjs` (`no-ts-suppression`) | Activo (Error) |
| Prohibido `debugger` en código | `scripts/audit-guardrails.mjs` (`no-debugger`) | Activo (Error) |
| Prohibido secretos hardcodeados | `scripts/audit-guardrails.mjs` (`no-hardcoded-secrets`) + `audit:keys` | Activo (Error) |
| Prohibido `useEffect` injustificado en archivos nuevos/editados | `scripts/audit-guardrails.mjs --changed` (`no-unjustified-use-effect`) | Activo (Error en diff / Warn en legacy) |
| Prohibido `console.log` en producción en archivos nuevos/editados | `scripts/audit-guardrails.mjs --changed` (`no-prod-console-log`) | Activo (Error en diff / Warn en legacy) |
| Año oficial de origen/copyright estrictamente `2025` | `AGENTS.md` + `tests/components/honest-ownership-audit.test.ts` | Activo (Test) |
| Precisión monetaria con `BigInt` | `AGENTS.md` + `src/core/domain/financial/financialEngine.test.ts` | Activo (Test) |

## Historial de Evaluaciones (Runs)

| Fecha | Tarea | Iteraciones | Score | Falla detectada | Acción / Promoción |
| :--- | :--- | :---: | :---: | :--- | :--- |
| 2026-11-21 | Bootstrap sistema multi-agente (3 pilares) | 1 | 100/100 | Ninguna | Creados `verify-loop.mjs`, `audit-guardrails.mjs` y skill `autonomous-agent-loop` |
| 2026-12-06 | Animación SVG + Efecto Gota GSAP + Footer minimalista | 2 | 100/100 | (1) CSS `transform` sobre `<g transform="translate">` pisaba coordenadas SVG; (2) Tailwind v4 `space-y-*` agregaba `margin-bottom` a indicadores `absolute`; (3) Count-Up imperativo sobre datos async congelaba KPIs en `0`; (4) Badges `99.99%` agregaban ruido visual | (1) Separar `<g transform>` externo de `<g className>` interno; (2) Usar `flex gap-*` + `top/left/width/height` con `m-0` y `ResizeObserver`; (3) Usar componente React `<LiquidCountUp>` / `<KineticNumber>` sin cachear `0`; (4) Prohibir métricas inventadas `99.9x%` y mantener footers sobrios; agregada skill `monorepo-async-architecture` |
| 2026-12-06 | Rollout CSS Craft FX (`Magnetic` + Eyebrow Badges) | 1 | 100/100 | (1) Integración Euler de 1 paso (`dt=1/60`) en `<Magnetic>` con `mass=0.1, damping=15` diverge exponencialmente (`c*dt/m = 2.5 > 2`) y expulsa CTAs fuera de pantalla al pasar el cursor; (2) `<Badge>` de `@astryxdesign/core` renderizaba óvalos verde lima apretados sin padding con texto negro desbordando | (1) Usar sub-stepping (`8 pasos/frame`, `c*h/m = 0.31 << 2`) + clamp de seguridad en `<Magnetic>` en los 11 repos y documentarlo en `css-craft-fx`; (2) Reemplazar `<Badge>` de `@astryxdesign/core` por micro-chips hairline translúcidos con padding generoso |
