'use client'

import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

const STORY_DURATION_SEC = 30

export type StoryAct = 0 | 1 | 2

interface DevRackStoryAnimationProps {
  lang?: string
}

interface ActCopy {
  step: string
  label: string
  screenTag: string
}

const STORY_COPY: Record<'es' | 'en' | 'pt', readonly [ActCopy, ActCopy, ActCopy]> = {
  es: [
    { step: '01/03', label: 'Código propio en PC + Notebook', screenTag: 'DEV · CODE' },
    { step: '02/03', label: 'Compilando & conectando rack', screenTag: 'BUILD · 100%' },
    { step: '03/03', label: 'Sistema en producción · 200 OK', screenTag: 'LIVE · 200 OK' },
  ],
  en: [
    { step: '01/03', label: 'Writing custom code on PC + Laptop', screenTag: 'DEV · CODE' },
    { step: '02/03', label: 'Building & syncing server rack', screenTag: 'BUILD · 100%' },
    { step: '03/03', label: 'System live in production · 200 OK', screenTag: 'LIVE · 200 OK' },
  ],
  pt: [
    { step: '01/03', label: 'Código próprio no PC + Notebook', screenTag: 'DEV · CODE' },
    { step: '02/03', label: 'Compilando & conectando rack', screenTag: 'BUILD · 100%' },
    { step: '03/03', label: 'Sistema em produção · 200 OK', screenTag: 'LIVE · 200 OK' },
  ],
}

export function resolveStoryAct(elapsedSec: number): StoryAct {
  const normalized = ((elapsedSec % STORY_DURATION_SEC) + STORY_DURATION_SEC) % STORY_DURATION_SEC
  if (normalized < 10) return 0
  if (normalized < 20) return 1
  return 2
}

/**
 * Animación vectorial liviana de 30 segundos (Principio → Medio → Fin)
 * ilustrando a un Dev programando en Notebook + PC conectado a un Rack de Sistemas.
 * Cero dependencias pesadas; animaciones GPU-only y soporte estático para reduced-motion.
 */
export function DevRackStoryAnimation({ lang = 'es' }: DevRackStoryAnimationProps) {
  const [elapsedSec, setElapsedSec] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  // guardrail-ok(useEffect): sincroniza preferencia prefers-reduced-motion del navegador
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setReducedMotion(mq.matches)
      if (mq.matches) {
        setIsPlaying(false)
        setElapsedSec(24) // Acto final estático LIVE 200 OK
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // guardrail-ok(useEffect): temporizador liviano (250ms) para la historia de 30 segundos
  useEffect(() => {
    if (!isPlaying || reducedMotion) return
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.25
        return next >= STORY_DURATION_SEC ? 0 : next
      })
    }, 250)
    return () => window.clearInterval(timer)
  }, [isPlaying, reducedMotion])

  const act = resolveStoryAct(elapsedSec)
  const copyLocale = lang === 'en' ? 'en' : lang === 'pt' ? 'pt' : 'es'
  const currentCopy = STORY_COPY[copyLocale][act]
  const progressRatio = Math.min(1, Math.max(0.02, elapsedSec / STORY_DURATION_SEC))
  const secondsDisplay = `${String(Math.floor(elapsedSec)).padStart(2, '0')}s`
  const pausedClass = !isPlaying || reducedMotion ? 'dev-story-paused' : ''

  const jumpToAct = (targetAct: StoryAct) => {
    setElapsedSec(targetAct * 10 + 0.25)
  }

  return (
    <div
      className={`dev-story-root relative w-full overflow-hidden rounded-lg border border-[#e2e8f0] bg-[#f8fafc]/95 p-2.5 shadow-2xs sm:max-w-[430px] ${pausedClass}`}
      aria-label="Animación de 30 segundos: Dev programando PC, notebook y rack de sistemas"
    >
      <style>{`
        @keyframes devTypeL {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes devTypeR {
          0%, 100% { transform: translateY(-2px); }
          50% { transform: translateY(0.5px); }
        }
        @keyframes devHeadBob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(1.2px) rotate(1.5deg); }
        }
        @keyframes devCelebrate {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes devSteam {
          0% { opacity: 0; transform: translateY(4px); }
          45% { opacity: 0.75; }
          100% { opacity: 0; transform: translateY(-8px); }
        }
        @keyframes devPacketFlow {
          0% { transform: translateX(0px); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateX(62px); opacity: 0; }
        }
        @keyframes devLedPulse {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 1; }
        }
        @keyframes devLivePop {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2.5px); }
        }
        .dev-type-l { animation: devTypeL 0.34s ease-in-out infinite; }
        .dev-type-r { animation: devTypeR 0.34s ease-in-out infinite; }
        .dev-head-bob { animation: devHeadBob 1.8s ease-in-out infinite; transform-origin: 48px 42px; }
        .dev-celebrate { animation: devCelebrate 0.9s ease-in-out infinite; }
        .dev-steam-1 { animation: devSteam 2.2s ease-out infinite; }
        .dev-steam-2 { animation: devSteam 2.2s ease-out 0.9s infinite; }
        .dev-packet-1 { animation: devPacketFlow 1.25s linear infinite; }
        .dev-packet-2 { animation: devPacketFlow 1.25s linear 0.6s infinite; }
        .dev-led-1 { animation: devLedPulse 1.1s ease-in-out infinite; }
        .dev-led-2 { animation: devLedPulse 1.1s ease-in-out 0.35s infinite; }
        .dev-led-3 { animation: devLedPulse 1.1s ease-in-out 0.7s infinite; }
        .dev-live-pop { animation: devLivePop 1.8s ease-in-out infinite; }
        .dev-story-paused * { animation: none !important; }
        @media (prefers-reduced-motion: reduce) {
          .dev-story-root * { animation: none !important; }
        }
      `}</style>

      {/* Cabecera compacta de estado + controles */}
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`inline-block h-2 w-2 shrink-0 rounded-full ${
              act === 2 ? 'bg-[#047857]' : act === 1 ? 'bg-[#2563eb]' : 'bg-[#d97706]'
            }`}
            aria-hidden="true"
          />
          <span className="v2-mono-num truncate text-[10.5px] font-semibold text-[#0f172a]">
            {currentCopy.step} · {currentCopy.label}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <span className="v2-mono-num text-[10px] text-[#64748b]">{secondsDisplay}/30s</span>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pausar animación' : 'Reproducir animación'}
            title={isPlaying ? 'Pausar' : 'Reproducir'}
            className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[#cbd5e1] bg-white text-[#334155] transition-colors hover:border-[#94a3b8] hover:text-[#0f172a]"
          >
            {isPlaying ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setElapsedSec(0)
              if (!reducedMotion) setIsPlaying(true)
            }}
            aria-label="Reiniciar animación desde 0 segundos"
            title="Reiniciar 30s"
            className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[#cbd5e1] bg-white text-[#334155] transition-colors hover:border-[#94a3b8] hover:text-[#0f172a]"
          >
            <RotateCcw className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>

      {/* Escena Vectorial Minimalista: Dev + Notebook + PC + Cable Bus + Rack 3U */}
      <svg
        viewBox="0 0 380 108"
        className="block h-[96px] w-full sm:h-[104px]"
        role="img"
        aria-label={`Escena ${currentCopy.step}: ${currentCopy.label}`}
      >
        {/* Fondo técnico sutil */}
        <rect x="0" y="0" width="380" height="108" rx="6" fill="#ffffff" stroke="#e2e8f0" />

        {/* Línea de escritorio */}
        <line
          x1="12"
          y1="88"
          x2="255"
          y2="88"
          stroke="#cbd5e1"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* === 1. TAZA DE CAFÉ CON VAPOR === */}
        <g transform="translate(18, 72)">
          <rect
            x="0"
            y="5"
            width="11"
            height="11"
            rx="2"
            fill="#f1f5f9"
            stroke="#475569"
            strokeWidth="1.4"
          />
          <path d="M11 8 C15 8, 15 13, 11 13" fill="none" stroke="#475569" strokeWidth="1.4" />
          <path
            className="dev-steam-1"
            d="M3 3 Q5 0 3 -3"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            className="dev-steam-2"
            d="M7 3 Q9 0 7 -3"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {/* === 2. DEV MINIMALISTA CON AURICULARES === */}
        <g>
          {/* Torso */}
          <path d="M39 87 C39 67, 45 58, 56 58 C67 58, 73 67, 73 87 Z" fill="#0f172a" />
          {/* Badge verde en remera */}
          <rect x="52" y="69" width="8" height="3" rx="1.5" fill="#10b981" />

          {/* Cabeza + auriculares */}
          <g className={act === 2 ? 'dev-celebrate' : 'dev-head-bob'}>
            {/* Arco de auriculares */}
            <path d="M44 42 C44 30, 68 30, 68 42" fill="none" stroke="#047857" strokeWidth="2.4" />
            <circle cx="56" cy="43" r="11" fill="#fde68a" stroke="#0f172a" strokeWidth="1.6" />
            {/* Copas auriculares */}
            <rect x="42.5" y="39" width="3.5" height="8" rx="1.5" fill="#0f172a" />
            <rect x="66" y="39" width="3.5" height="8" rx="1.5" fill="#0f172a" />
            {/* Anteojos */}
            <rect
              x="49.5"
              y="40.5"
              width="5.5"
              height="4"
              rx="1"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.2"
            />
            <rect
              x="57"
              y="40.5"
              width="5.5"
              height="4"
              rx="1"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.2"
            />
            <line x1="55" y1="42.5" x2="57" y2="42.5" stroke="#0f172a" strokeWidth="1.2" />
            {/* Expresión: concentrado (Acto I/II) vs sonrisa (Acto III) */}
            {act === 2 ? (
              <path
                d="M52 48.5 Q56 52 60 48.5"
                fill="none"
                stroke="#0f172a"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ) : (
              <line
                x1="53"
                y1="49"
                x2="59"
                y2="49"
                stroke="#0f172a"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Brazos/Manos: tipeando rápido en Acto I y II, festejando en Acto III */}
          {act === 2 ? (
            <g className="dev-celebrate">
              <path d="M42 66 L32 49" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <path d="M70 66 L80 49" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
              <circle cx="32" cy="47.5" r="2.6" fill="#fde68a" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx="80" cy="47.5" r="2.6" fill="#fde68a" stroke="#0f172a" strokeWidth="1.2" />
            </g>
          ) : (
            <g>
              <circle
                className="dev-type-l"
                cx="78"
                cy="83"
                r="3"
                fill="#fde68a"
                stroke="#0f172a"
                strokeWidth="1.3"
              />
              <circle
                className="dev-type-r"
                cx="87"
                cy="83"
                r="3"
                fill="#fde68a"
                stroke="#0f172a"
                strokeWidth="1.3"
              />
            </g>
          )}
        </g>

        {/* === 3. NOTEBOOK ABIERTA EN ESCRITORIO === */}
        <g transform="translate(88, 66)">
          {/* Pantalla notebook */}
          <path d="M5 0 L33 0 L37 19 L1 19 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
          {/* Líneas de código en notebook */}
          <rect x="7" y="4" width="12" height="2" rx="1" fill="#10b981" />
          <rect x="7" y="8" width="19" height="2" rx="1" fill={act === 0 ? '#f59e0b' : '#38bdf8'} />
          <rect x="7" y="12" width="15" height="2" rx="1" fill="#94a3b8" />
          {/* Base notebook */}
          <rect x="-2" y="19" width="42" height="3" rx="1.5" fill="#64748b" />
        </g>

        {/* === 4. PC MONITOR PRINCIPAL === */}
        <g transform="translate(142, 24)">
          {/* Marco monitor */}
          <rect
            x="0"
            y="0"
            width="90"
            height="54"
            rx="5"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.6"
          />
          {/* Barra superior ventana */}
          <circle cx="7" cy="7" r="1.7" fill="#ef4444" />
          <circle cx="13" cy="7" r="1.7" fill="#f59e0b" />
          <circle cx="19" cy="7" r="1.7" fill="#10b981" />
          <text
            x="83"
            y="9.5"
            textAnchor="end"
            fill={act === 2 ? '#34d399' : act === 1 ? '#60a5fa' : '#fbbf24'}
            fontSize="6.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {currentCopy.screenTag}
          </text>

          {/* Contenido dinámico del monitor según Acto */}
          {act === 0 && (
            <g>
              <rect x="8" y="16" width="28" height="3" rx="1.5" fill="#34d399" />
              <rect x="8" y="23" width="54" height="3" rx="1.5" fill="#94a3b8" />
              <rect x="14" y="30" width="42" height="3" rx="1.5" fill="#fbbf24" />
              <rect x="14" y="37" width="60" height="3" rx="1.5" fill="#38bdf8" />
              <rect
                x="8"
                y="44"
                width="20"
                height="3"
                rx="1.5"
                fill="#34d399"
                className="dev-led-1"
              />
            </g>
          )}

          {act === 1 && (
            <g>
              <text x="8" y="23" fill="#e2e8f0" fontSize="7" fontFamily="monospace">
                $ deploy --rack
              </text>
              <rect x="8" y="28" width="74" height="6" rx="3" fill="#1e293b" />
              <rect x="8" y="28" width="62" height="6" rx="3" fill="#10b981" />
              <text
                x="8"
                y="44"
                fill="#34d399"
                fontSize="6.8"
                fontFamily="monospace"
                fontWeight="700"
              >
                ✓ 30/30 TESTS PASS
              </text>
            </g>
          )}

          {act === 2 && (
            <g>
              {/* Curva de telemetría verde */}
              <polyline
                points="8,42 20,37 32,39 46,27 60,29 74,19 82,21"
                fill="none"
                stroke="#34d399"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="82" cy="21" r="2.6" fill="#34d399" className="dev-led-1" />
              <text
                x="8"
                y="23"
                fill="#34d399"
                fontSize="7"
                fontFamily="monospace"
                fontWeight="700"
              >
                UPTIME · EDGE OK
              </text>
            </g>
          )}

          {/* Base del monitor */}
          <rect x="38" y="54" width="14" height="7" fill="#475569" />
          <rect x="27" y="61" width="36" height="3" rx="1.5" fill="#64748b" />
        </g>

        {/* === 5. CABLE BUS DE RED (PC -> RACK) CON PAQUETES ANIMADOS === */}
        <g>
          <path
            d="M232 62 L298 62"
            fill="none"
            stroke={act >= 1 ? '#10b981' : '#cbd5e1'}
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {act >= 1 && (
            <>
              <circle cx="234" cy="62" r="3.2" fill="#047857" className="dev-packet-1" />
              <circle cx="234" cy="62" r="2.4" fill="#34d399" className="dev-packet-2" />
            </>
          )}
        </g>

        {/* === 6. RACK DE SISTEMAS (3U CABINET) === */}
        <g transform="translate(298, 22)">
          {/* Gabinete Rack */}
          <rect
            x="0"
            y="0"
            width="68"
            height="72"
            rx="5"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.6"
          />

          {/* Unidad 1U: API */}
          <rect x="6" y="8" width="56" height="15" rx="2.5" fill="#1e293b" />
          <circle
            cx="12"
            cy="15.5"
            r="2.4"
            fill={act >= 1 ? '#10b981' : '#f59e0b'}
            className={act >= 1 ? 'dev-led-1' : ''}
          />
          <rect x="19" y="13.5" width="22" height="4" rx="1.5" fill="#475569" />
          <text x="58" y="18" textAnchor="end" fill="#94a3b8" fontSize="6" fontFamily="monospace">
            API
          </text>

          {/* Unidad 2U: DB */}
          <rect x="6" y="28" width="56" height="15" rx="2.5" fill="#1e293b" />
          <circle
            cx="12"
            cy="35.5"
            r="2.4"
            fill={act >= 1 ? '#10b981' : '#64748b'}
            className={act >= 1 ? 'dev-led-2' : ''}
          />
          <rect x="19" y="33.5" width="26" height="4" rx="1.5" fill="#475569" />
          <text x="58" y="38" textAnchor="end" fill="#94a3b8" fontSize="6" fontFamily="monospace">
            DB
          </text>

          {/* Unidad 3U: EDGE */}
          <rect x="6" y="48" width="56" height="15" rx="2.5" fill="#1e293b" />
          <circle
            cx="12"
            cy="55.5"
            r="2.4"
            fill={act === 2 ? '#34d399' : act === 1 ? '#38bdf8' : '#64748b'}
            className={act >= 1 ? 'dev-led-3' : ''}
          />
          <rect x="19" y="53.5" width="18" height="4" rx="1.5" fill="#475569" />
          <text x="58" y="58" textAnchor="end" fill="#94a3b8" fontSize="6" fontFamily="monospace">
            SSL
          </text>

          {/* Sello LIVE flotante sobre el Rack en Acto III */}
          {act === 2 && (
            <g className="dev-live-pop" transform="translate(8, -14)">
              <rect x="0" y="0" width="52" height="13" rx="6.5" fill="#047857" />
              <text
                x="26"
                y="8.8"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="6.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                LIVE · 200
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* Barra inferior de progreso 30s + saltos rápidos a Principio / Medio / Fin */}
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1" role="group" aria-label="Actos de la animación">
          {([0, 1, 2] as const).map((idx) => {
            const active = act === idx
            const names = ['Principio', 'Medio', 'Fin']
            return (
              <button
                key={idx}
                type="button"
                onClick={() => jumpToAct(idx)}
                aria-pressed={active}
                className={`cursor-pointer rounded px-1.5 py-0.5 font-mono text-[9.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#0f172a] text-white'
                    : 'text-[#64748b] hover:bg-[#e2e8f0]/70 hover:text-[#0f172a]'
                }`}
              >
                {names[idx]}
              </button>
            )
          })}
        </div>

        <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]" aria-hidden="true">
          <div
            className="h-full w-full origin-left rounded-full bg-[#047857] transition-transform duration-200 ease-linear"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      </div>
    </div>
  )
}
