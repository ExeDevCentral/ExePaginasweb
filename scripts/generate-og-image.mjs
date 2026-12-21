/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Genera la imagen Open Graph oficial (1200x630) para Instagram, Facebook,
 * WhatsApp, Telegram, X y LinkedIn usando Playwright + Sharp.
 *
 * Uso: node scripts/generate-og-image.mjs
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')

const WIDTH = 1200
const HEIGHT = 630

const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Space+Grotesk:wght@600;700&display=swap"
      rel="stylesheet"
    />
    <style>
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      body {
        width: ${WIDTH}px;
        height: ${HEIGHT}px;
        overflow: hidden;
        background: #090d16;
        color: #f8fafc;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        -webkit-font-smoothing: antialiased;
        position: relative;
      }

      /* Architectural double-scale grid matching GatewayScreen */
      .bg-grid {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px),
          linear-gradient(to right, rgba(148, 163, 184, 0.03) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(148, 163, 184, 0.03) 1px, transparent 1px);
        background-size: 96px 96px, 96px 96px, 24px 24px, 24px 24px;
        mask-image: radial-gradient(ellipse 85% 85% at 50% 45%, black 35%, transparent 100%);
      }

      /* Restrained ambient glows (css-craft-fx) */
      .glow-emerald {
        position: absolute;
        top: -140px;
        right: -80px;
        width: 680px;
        height: 540px;
        background: radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(16, 185, 129, 0) 68%);
      }

      .glow-blue {
        position: absolute;
        bottom: -180px;
        left: -100px;
        width: 620px;
        height: 500px;
        background: radial-gradient(circle, rgba(59, 130, 246, 0.18) 0%, rgba(59, 130, 246, 0) 70%);
      }

      /* Subtle outer frame hairline */
      .frame {
        position: relative;
        z-index: 2;
        width: 100%;
        height: 100%;
        padding: 54px 60px;
        display: grid;
        grid-template-columns: 1.22fr 0.92fr;
        gap: 44px;
        align-items: center;
      }

      /* Left editorial column */
      .left {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        padding: 6px 0;
      }

      .brand-row {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .brand-mark {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 58px;
        height: 36px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
        padding: 7px 9px;
      }

      .brand-name {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 20px;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: #f8fafc;
      }

      .domain-pill {
        margin-left: auto;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.32);
        font-family: 'JetBrains Mono', monospace;
        font-size: 13px;
        font-weight: 600;
        color: #6ee7b7;
        letter-spacing: 0.01em;
      }

      .dot-live {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #10b981;
        box-shadow: 0 0 10px rgba(16, 185, 129, 0.9);
      }

      .hero-copy {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .headline {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 58px;
        font-weight: 700;
        line-height: 1.05;
        letter-spacing: -0.035em;
        color: #f8fafc;
      }

      .headline-accent {
        background: linear-gradient(95deg, #34d399 0%, #38bdf8 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .subtitle {
        font-size: 21px;
        line-height: 1.48;
        color: #cbd5e1;
        font-weight: 400;
        max-width: 540px;
      }

      .pills {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 10px 16px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
        font-size: 15px;
        font-weight: 600;
        color: #e2e8f0;
      }

      .pill-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
      }

      /* Right visual showcase (Web + Mobile + Live System) */
      .visual {
        position: relative;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding-bottom: 20px;
      }

      .browser-card {
        position: relative;
        width: 100%;
        border-radius: 20px;
        background: linear-gradient(180deg, rgba(17, 24, 39, 0.96) 0%, rgba(10, 15, 28, 0.98) 100%);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow:
          0 28px 60px -16px rgba(0, 0, 0, 0.72),
          inset 0 1px 0 rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }

      .browser-top {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 14px 18px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.02);
      }

      .win-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
      }

      .url-bar {
        margin-left: 10px;
        flex: 1;
        height: 26px;
        border-radius: 8px;
        background: rgba(9, 13, 22, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 0 12px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 12px;
        color: #94a3b8;
      }

      .browser-body {
        padding: 24px 22px 26px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .mini-hero {
        padding: 18px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(59, 130, 246, 0.09) 100%);
        border: 1px solid rgba(16, 185, 129, 0.24);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .mini-tag {
        font-family: 'JetBrains Mono', monospace;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.08em;
        color: #6ee7b7;
        text-transform: uppercase;
      }

      .mini-title {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 22px;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: #f8fafc;
        line-height: 1.2;
      }

      .mini-cta-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 4px;
      }

      .mini-btn {
        padding: 8px 14px;
        border-radius: 8px;
        background: #10b981;
        color: #042f2e;
        font-size: 12px;
        font-weight: 700;
      }

      .mini-btn-ghost {
        padding: 8px 12px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #cbd5e1;
        font-size: 12px;
        font-weight: 600;
      }

      .metrics-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .metric-box {
        padding: 14px 15px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .metric-val {
        font-family: 'Space Grotesk', sans-serif;
        font-size: 24px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: #f8fafc;
      }

      .metric-label {
        font-size: 12px;
        color: #94a3b8;
        font-weight: 500;
      }

      .sparkline-box {
        padding: 14px 16px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.025);
        border: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .spark-text {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .spark-title {
        font-size: 13px;
        font-weight: 600;
        color: #e2e8f0;
      }

      .spark-sub {
        font-family: 'JetBrains Mono', monospace;
        font-size: 11px;
        color: #34d399;
      }

      /* Floating verified mobile/status badge */
      .floating-badge {
        position: absolute;
        right: -14px;
        bottom: 4px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 11px 16px;
        border-radius: 14px;
        background: #0f172a;
        border: 1px solid rgba(16, 185, 129, 0.45);
        box-shadow:
          0 16px 36px rgba(0, 0, 0, 0.7),
          inset 0 1px 0 rgba(255, 255, 255, 0.1);
      }

      .check-circle {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: rgba(16, 185, 129, 0.18);
        border: 1px solid rgba(16, 185, 129, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #34d399;
      }

      .badge-text {
        display: flex;
        flex-direction: column;
        gap: 1px;
      }

      .badge-title {
        font-size: 13px;
        font-weight: 700;
        color: #f8fafc;
      }

      .badge-sub {
        font-size: 11px;
        color: #94a3b8;
      }
    </style>
  </head>
  <body>
    <div class="bg-grid"></div>
    <div class="glow-emerald"></div>
    <div class="glow-blue"></div>

    <div class="frame">
      <!-- LEFT: Clear Editorial Identity -->
      <div class="left">
        <div class="brand-row">
          <div class="brand-mark">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 535 200" fill="none" width="40" height="16">
              <path
                d="M 20 0 L 157.5 0 L 126 42 L 62 42 L 62 79 L 115 79 L 115 121 L 62 121 L 62 158 L 126 158 L 157.5 200 L 20 200 Z"
                fill="#f8fafc"
              />
              <path
                d="M 170 0 L 212 0 L 250 64.4 L 288 0 L 330 0 L 271 100 L 330 200 L 288 200 L 250 135.6 L 212 200 L 170 200 L 229 100 Z"
                fill="#f8fafc"
              />
              <path
                d="M 480 0 L 342.5 0 L 374 42 L 438 42 L 438 79 L 385 79 L 385 121 L 438 121 L 438 158 L 374 158 L 342.5 200 L 480 200 Z"
                fill="#f8fafc"
              />
              <rect x="493" y="165" width="35" height="35" fill="#10b981" rx="3" />
            </svg>
          </div>
          <span class="brand-name">Exe Páginas Web</span>
          <span class="domain-pill">
            <span class="dot-live"></span>
            exepaginasweb.com
          </span>
        </div>

        <div class="hero-copy">
          <h1 class="headline">
            Páginas Web y<br />
            <span class="headline-accent">Sistemas a Medida</span>
          </h1>
          <p class="subtitle">
            Diseño moderno, tiendas online y software 100% propio para que tu negocio se vea profesional y venda todos los días.
          </p>
        </div>

        <div class="pills">
          <div class="pill">
            <span class="pill-dot" style="background: #10b981"></span>
            Sitios Web
          </div>
          <div class="pill">
            <span class="pill-dot" style="background: #38bdf8"></span>
            Tiendas Online
          </div>
          <div class="pill">
            <span class="pill-dot" style="background: #818cf8"></span>
            Sistemas SaaS
          </div>
        </div>
      </div>

      <!-- RIGHT: Instant-Read Visual Preview Card -->
      <div class="visual">
        <div class="browser-card">
          <div class="browser-top">
            <span class="win-dot" style="background: #ef4444; opacity: 0.85"></span>
            <span class="win-dot" style="background: #f59e0b; opacity: 0.85"></span>
            <span class="win-dot" style="background: #10b981; opacity: 0.85"></span>
            <div class="url-bar">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>exepaginasweb.com</span>
            </div>
          </div>

          <div class="browser-body">
            <div class="mini-hero">
              <span class="mini-tag">Arquitectura Web &amp; Cloud</span>
              <div class="mini-title">Tu web rápida, clara y lista para recibir clientes.</div>
              <div class="mini-cta-row">
                <span class="mini-btn">Cotizar proyecto</span>
                <span class="mini-btn-ghost">Ver demos</span>
              </div>
            </div>

            <div class="metrics-grid">
              <div class="metric-box">
                <span class="metric-val" style="color: #34d399">100%</span>
                <span class="metric-label">Código propio</span>
              </div>
              <div class="metric-box">
                <span class="metric-val" style="color: #38bdf8">99/100</span>
                <span class="metric-label">Velocidad web</span>
              </div>
            </div>

            <div class="sparkline-box">
              <div class="spark-text">
                <span class="spark-title">Web + Celular + Panel</span>
                <span class="spark-sub">ONLINE 24/7 · SSL ACTIVO</span>
              </div>
              <svg width="124" height="38" viewBox="0 0 124 38" fill="none">
                <defs>
                  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#10b981" stop-opacity="0.35" />
                    <stop offset="100%" stop-color="#10b981" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 32 L24 28 L46 29 L68 18 L92 14 L122 4 L122 38 L2 38 Z"
                  fill="url(#sparkFill)"
                />
                <path
                  d="M2 32 L24 28 L46 29 L68 18 L92 14 L122 4"
                  stroke="#34d399"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle cx="122" cy="4" r="3.5" fill="#34d399" />
              </svg>
            </div>
          </div>
        </div>

        <div class="floating-badge">
          <div class="check-circle">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div class="badge-text">
            <span class="badge-title">Sin plantillas</span>
            <span class="badge-sub">Diseño &amp; desarrollo directo</span>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>
`

async function main() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 2,
    })

    await page.setContent(html, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)

    const rawBuffer = await page.screenshot({ type: 'png' })

    const pngPath = path.join(PUBLIC_DIR, 'og-image.png')
    const jpgPath = path.join(PUBLIC_DIR, 'og-image.jpg')
    const webpPath = path.join(PUBLIC_DIR, 'og-image.webp')

    // Downscale 2x -> 1200x630 with Lanczos3 for crisp anti-aliased typography
    // Optimize PNG strictly under 300KB for WhatsApp / Meta / Telegram compatibility
    await sharp(rawBuffer)
      .resize(WIDTH, HEIGHT, { kernel: sharp.kernel.lanczos3 })
      .png({ compressionLevel: 9, palette: false, effort: 10 })
      .toFile(pngPath)

    await sharp(rawBuffer)
      .resize(WIDTH, HEIGHT, { kernel: sharp.kernel.lanczos3 })
      .jpeg({ quality: 88, progressive: false, mozjpeg: false })
      .toFile(jpgPath)

    await sharp(rawBuffer)
      .resize(WIDTH, HEIGHT, { kernel: sharp.kernel.lanczos3 })
      .webp({ quality: 88, effort: 6 })
      .toFile(webpPath)

    for (const file of [pngPath, jpgPath, webpPath]) {
      const stat = await fs.stat(file)
      const meta = await sharp(file).metadata()
      console.log(
        `${path.basename(file)}: ${meta.width}x${meta.height} — ${(stat.size / 1024).toFixed(1)} KB`
      )
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
