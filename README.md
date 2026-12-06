<div align="center">

# ExePaginasWeb

### *Custom Web Systems, Cloud Platforms & Dedicated Linux Infrastructure — Est. 2025*

[![Next.js 16](https://img.shields.io/badge/Next.js-16_App_Router-090d16?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.3_+_Compiler-090d16?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-5.7_Strict-090d16?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.3-090d16?style=for-the-badge&logo=tailwind-css&logoColor=38B2AC)](https://tailwindcss.com/)
[![Supabase RLS](https://img.shields.io/badge/Supabase-PostgreSQL_RLS-090d16?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Vitest](https://img.shields.io/badge/Vitest-361_Tests_Passing-090d16?style=for-the-badge&logo=vitest&logoColor=6E9F18)](https://vitest.dev/)
[![Playwright WCAG AA](https://img.shields.io/badge/Playwright-E2E_+_WCAG_AA-090d16?style=for-the-badge&logo=playwright&logoColor=45BA4B)](https://playwright.dev/)

<p align="center">
  Direct engineering platform by <b>Exequiel Echevarría</b> (Software &amp; Web Architect · Rosario, Argentina).<br/>
  Hexagonal Domain Kernel · BigInt Monetary Precision · 7-Language i18n · Multi-Tenant Supabase RLS · CSS Craft &amp; GSAP Kinetic FX.
</p>

</div>

---

## 1. Platform Surfaces & Experience Architecture

ExePaginasWeb runs a **dual-reading public experience** paired with dedicated operational portals:

| Route | Experience | Highlights |
| :--- | :--- | :--- |
| **`/`** | **Editorial Gateway** | Auto-detecting 7-language entry threshold (`es`, `en`, `pt-BR`, `de`, `fr`, `ar`, `zh-CN`) with persistent view preference and keyboard navigation (`[1]` / `[2]`). |
| **`/classic`** | **Interactive Studio** | Full studio walkthrough: `OptimusScaleHero`, live product monitor, executive **Ownership vs. Subscription** `BigInt` workstation (reactive 36-month SVG curve, `HTTP 402` cut simulator, seam-locked laser circuit, 4-axis CLI X-ray), production portfolio, and direct engineering intake. |
| **`/v2`** | **Direct Matrix & Pricing** | High-clarity architectural spec sheet: 12-column panoramic PyME → Custom Code → Deploy scene, 5 synchronized plan cards, Stretchy Pill 3-tier currency switcher (`ARS PyME` / `USD -31%` / `Global USD`), live `<KineticNumber>` pricing, and 1-click technical brief export. |
| **`/linux`** | **Linux Infrastructure Console** | Interactive OS operations portal (zero wall-of-text): 4 modular `<SpotlightCard>` hardware services (`POS Quiosco 4.5s`, `Rescate Flota 480 MB`, `Nodo LAN SQL 0.4ms`, `Guardia & Live USB 3 min`), live subsystem telemetry, TCO fleet savings calculator, and Kernel 6.12-LTS benchmark/TTY inspector. |
| **`/dashboard`** | **Unified Operations Cockpit** | Multi-tenant client & admin workspace with GSAP kinetic water-cascade transitions, aligned stretchy sidebar navigation, invoices & payments, SLA tickets, Linux fleet status, and editorial studio. |
| **`/cotizador` · `/tienda` · `/demos` · `/portafolio`** | **Commercial & Interactive Modules** | Interactive project quoter (`BigInt`), subscription store with PayPal & CBU flows, live operational demos, and production case studies. |

---

## 2. Clean Hexagonal Architecture & Layer Boundaries

Import boundaries are enforced automatically on every commit and CI run via `scripts/audit-imports.mjs`:

```text
┌────────────────────────────────────────────────────────────────────────┐
│              NEXT.JS 16 APP ROUTER · EDGE & API ADAPTERS               │
│   app/api/* (AI Streaming · Contact · Svix HMAC Webhooks · PayPal)     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│               HEXAGONAL DOMAIN KERNEL (`src/core/domain/`)             │
│   • Pure TypeScript — zero imports from React, Next, Supabase, or UI   │
│   • Financial Engine (`BigInt` arithmetic), Auth ACLs, Tenant Rules,   │
│     Reservations Collision, Onboarding & Editorial Linter              │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
         ┌─────────────────────────┴─────────────────────────┐
         ▼                                                   ▼
┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│    SUPABASE POSTGRESQL (RLS)     │        │     AI INFERENCE & TELEMETRY     │
│  33 Atomic SQL Migrations        │        │  Vercel AI SDK (Gemini / Groq)   │
│  Multi-Tenant Row Isolation      │        │  Sentry · PostHog · SpeedInsights│
└──────────────────────────────────┘        └──────────────────────────────────┘
```

### CSS Craft, Surface System & Kinetic Motion
- **Single Motion Token Source** (`src/lib/motion.ts`): calibrated cubic-beziers, springs, durations, and `prefers-reduced-motion` guards.
- **CSS Surface Primitives** (`src/styles/fx-surfaces.css`): 1px hairline gradient borders (`mask-composite: exclude`), inner specular highlights, static ambient glows, masked radial dot grids, and a single global SVG `feTurbulence` grain overlay.
- **Surgical FX Components** (`src/components/fx/`): `<SpotlightCard>`, `<BorderBeam>`, `<LaserCircuitOverlay>`, `<LaserSeamLine>`, `<DecodeText>`, `<BlurText>`, `<Magnetic>` (with 8-step spring sub-stepping for strict numerical stability), and `<NoiseOverlay>`.
- **GSAP Kinetic Primitives** (`src/shared/kineticMotion.tsx`): asymmetric leading/trailing `clip-path` `<StretchyPillTabs>`, vertical `useStretchyContainerIndicator`, blur-out `<KineticStage>`, `<MaskReveal>`, and `BigInt`-faithful `<KineticNumber>`.

---

## 3. Tech Stack

| Layer | Stack |
| :--- | :--- |
| **Core** | Next.js 16 (App Router + Turbopack) · React 19.3 + React Compiler · TypeScript 5.7 Strict |
| **Styling & Motion** | Tailwind CSS v4.3 · Custom CSS Craft FX · GSAP 3 · Framer Motion · Lenis |
| **Data & Auth** | Supabase SSR + PostgreSQL (RLS · 33 SQL migrations) · TanStack Query v5 · Zustand |
| **AI & Messaging** | Vercel AI SDK (`@ai-sdk/google`, `@ai-sdk/groq`) · Svix HMAC-SHA256 Webhooks |
| **i18n** | `i18next` + `react-i18next` · 7 full locales (`2,231` audited keys · 0 parity drift) |
| **Observability** | Sentry · PostHog · Vercel Analytics & Speed Insights |
| **Quality & E2E** | Vitest (`60` suites / `361` tests) · Playwright + `@axe-core/playwright` (WCAG 2.2 AA) |

---

## 4. Directory Structure

```text
ExePaginasweb/
├── app/                          # Next.js 16 App Router routes, metadata, global-error & API handlers
├── src/
│   ├── core/
│   │   ├── domain/               # Pure TypeScript domain kernel (financial BigInt, auth, tenant, i18n)
│   │   ├── i18n/locales/         # 7 synchronized JSON locale catalogs (es, en, pt-BR, de, fr, ar, zh-CN)
│   │   └── infra/                # Supabase repositories & in-memory test doubles
│   ├── components/
│   │   ├── fx/                   # Linear/Vercel CSS craft primitives (Spotlight, BorderBeam, Laser, Magnetic)
│   │   ├── linux/                # Interactive Linux Infrastructure Console (/linux)
│   │   ├── dashboard/            # Client & Admin Operations Cockpit
│   │   ├── Hero/ · layout/ · shared/
│   ├── faces/                    # Dual public interfaces (`classic/` and `v2/`)
│   ├── lib/                      # Motion tokens (`motion.ts`), telemetry & platform clients
│   ├── shared/                   # Leaf-layer utilities (`kineticMotion.tsx`, `GatewayScreen.tsx`)
│   └── styles/                   # `fx-surfaces.css` surface & laser token layer
├── supabase/migrations/          # 33 versioned PostgreSQL + RLS migration files
├── scripts/                      # `verify-loop.mjs`, `audit-guardrails.mjs`, `audit-imports.mjs`, `audit-i18n.mjs`, `run-agent-evals.mjs`
├── tests/                        # API, security, SEO, accessibility & component architecture suites
└── .agents/                      # Engineering skills, domain playbooks & evals ledger (`lessons.md`)
```

---

## 5. Development & Verification Commands

### Prerequisites
- **Node.js** `>= 24.x`
- **npm** `>= 10.x`

### Local Development
```bash
git clone https://github.com/ExeDevCentral/ExePaginasweb.git
cd ExePaginasweb
npm install
npm run dev
```

### Automated Quality Gates
```bash
# Fast unified feedback loop (TypeScript + ESLint + Guardrails + Import Boundaries + Vitest)
npm run verify:loop

# Full release gate (7-language i18n audit + verify:loop + Production Build + Playwright E2E)
npm run verify:full

# Individual checks
npm test                  # 60 Vitest suites · 361 tests
npm run typecheck         # tsc --noEmit (strict)
npm run lint              # ESLint + jsx-a11y + React Hooks rules
npm run audit:i18n        # 7-locale key parity & missing-key validator
npm run audit:guardrails  # Physical guardrails (no @ts-ignore, secrets, unjustified effects)
npm run audit:imports     # Clean architecture layer boundary enforcement
npm run evals:agents      # Regression evals for physical engineering guardrails
npm run build             # Next.js production build
```

---

## 6. Security & Reliability Invariants

- **Strict Security Headers** (`next.config.mjs`): HSTS (`max-age=31536000`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `COOP`.
- **Cryptographic Webhook Verification**: Raw-body HMAC-SHA256 verification via Svix with replay-window protection (`<= 300s`).
- **Deterministic Monetary Math**: Zero floating-point drift using `BigInt` for pricing, commissions, and multi-year financial projections.
- **Accessibility Conformance**: Automated WCAG 2.2 AA validation via Playwright + `@axe-core/playwright`, localized skip links, scoped keyboard shortcuts (`WCAG 2.1.4`), and strict `prefers-reduced-motion` support across all CSS and GSAP animations.

---

## 7. Contact & Authorship

**Exequiel Echevarría — Software & Web Architect**  
*ExePaginasWeb · Est. 2025 · Rosario, Argentina*

- **Portal:** [exepaginasweb.com](https://exepaginasweb.com)
- **WhatsApp:** [+54 9 341 6874786](https://wa.me/5493416874786)
- **Email:** [Contacto@exepaginasweb.com](mailto:Contacto@exepaginasweb.com)
- **GitHub:** [@ExeDevCentral](https://github.com/ExeDevCentral)

---

<div align="center">
  <sub>© 2025 Exequiel Echevarría — ExePaginasWeb. All rights reserved.</sub>
</div>
