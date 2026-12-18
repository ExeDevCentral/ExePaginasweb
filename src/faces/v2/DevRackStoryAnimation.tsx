'use client'

/**
 * © 2025 Exequiel Echevarría — ExePaginasWeb
 * Escena panorámica animada: Problema real en PyME → Crear Código Propio → Deploy → Gente trabajando sin trabas.
 * Cero dependencias externas pesadas; animaciones aceleradas por GPU (transform/opacity) y soporte reduced-motion.
 */

import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { StretchyPillTabs } from '@/shared/kineticMotion'

const STORY_PHASE_SEC = 5
const STORY_CYCLE_SEC = STORY_PHASE_SEC * 4

export type StoryPhase = 0 | 1 | 2 | 3

interface DevRackStoryAnimationProps {
  lang?: string
}

interface StoryLocaleCopy {
  ariaScene: string
  pauseLabel: string
  playLabel: string
  zones: {
    pyme: string
    code: string
    deploy: string
  }
  pills: readonly [string, string, string]
  statusLine: readonly [string, string, string, string]
  svgText: {
    paper1: string
    paper2: string
    chatAlert: string
    stalledTag: string
    solved1: string
    solved2: string
    solved3: string
    readyBox: string
    codeHeader: string
    deployReady: string
    returnArc: string
  }
}

type StoryLocaleKey = 'es' | 'en' | 'pt-BR' | 'de' | 'fr' | 'ar' | 'zh-CN'

function resolveStoryLocale(lang?: string): StoryLocaleKey {
  if (!lang) return 'es'
  const lower = lang.toLowerCase()
  if (lower.startsWith('en')) return 'en'
  if (lower.startsWith('pt')) return 'pt-BR'
  if (lower.startsWith('de')) return 'de'
  if (lower.startsWith('fr')) return 'fr'
  if (lower.startsWith('ar')) return 'ar'
  if (lower.startsWith('zh')) return 'zh-CN'
  return 'es'
}

const COPY_BY_LANG: Record<StoryLocaleKey, StoryLocaleCopy> = {
  es: {
    ariaScene:
      'Animación de ingeniería para PyMEs: del caos manual a crear el código propio, deployar a producción y destrabar el trabajo diario',
    pauseLabel: 'Pausar animación',
    playLabel: 'Reanudar animación',
    zones: {
      pyme: 'PYME · MOSTRADOR & EQUIPO',
      code: 'CÓDIGO PROPIO A MEDIDA',
      deploy: 'DEPLOY · PRODUCCIÓN',
    },
    pills: ['Problema', 'Sistema propio', 'Resultado'],
    statusLine: [
      'Planillas sueltas, WhatsApp colapsado y demoras frenando a la gente de trabajo',
      'Escribiendo arquitectura y código 100% propio adaptado al flujo real de la PyME',
      'Tests superados y deploy directo a servidores listos para operar sin caídas',
      'Pedidos ordenados, turnos solos y stock al día: el equipo trabaja tranquilo',
    ],
    svgText: {
      paper1: 'PLANILLAS',
      paper2: 'SIN STOCK',
      chatAlert: 'MSJ +19',
      stalledTag: 'TRABADO',
      solved1: '✓ Turnos solos',
      solved2: '✓ Stock al día',
      solved3: '✓ Cobro listo',
      readyBox: 'PEDIDO OK',
      codeHeader: 'pyme-core.ts',
      deployReady: 'DEPLOY OK',
      returnArc: 'SISTEMA EN VIVO EN EL LOCAL',
    },
  },
  en: {
    ariaScene:
      'SMB engineering animation: from manual bottlenecks to writing custom code, deploying to production, and solving daily work friction',
    pauseLabel: 'Pause animation',
    playLabel: 'Resume animation',
    zones: {
      pyme: 'SMB · SHOP FLOOR & TEAM',
      code: 'CUSTOM CODE STUDIO',
      deploy: 'DEPLOY · PRODUCTION',
    },
    pills: ['Bottleneck', 'Custom system', 'Results'],
    statusLine: [
      'Paper spreadsheets, flooded chats, and stock delays slowing down working teams',
      'Building 100% custom architecture tailored to the business workflow',
      'Tests passing and zero-friction deploy shipping straight to cloud servers',
      'Orders flowing, automated bookings, and synced stock for stress-free work',
    ],
    svgText: {
      paper1: 'MANUAL CSV',
      paper2: 'STOCK GAP',
      chatAlert: 'CHAT +19',
      stalledTag: 'DELAYED',
      solved1: '✓ Auto bookings',
      solved2: '✓ Synced stock',
      solved3: '✓ Paid & ready',
      readyBox: 'ORDER OK',
      codeHeader: 'smb-core.ts',
      deployReady: 'DEPLOY OK',
      returnArc: 'LIVE SYSTEM AT WORKSPACE',
    },
  },
  'pt-BR': {
    ariaScene:
      'Animação para PMEs: do caos manual à criação de código próprio, deploy em produção e rotina de trabalho resolvida',
    pauseLabel: 'Pausar animação',
    playLabel: 'Retomar animação',
    zones: {
      pyme: 'PME · BALCÃO & EQUIPE',
      code: 'CÓDIGO PRÓPRIO SOB MEDIDA',
      deploy: 'DEPLOY · PRODUÇÃO',
    },
    pills: ['Gargalo', 'Sistema próprio', 'Resultado'],
    statusLine: [
      'Planilhas manuais, WhatsApp lotado e atrasos travando quem precisa trabalhar',
      'Criando arquitetura e código 100% próprio para a operação real da PME',
      'Testes aprovados e deploy direto em produção com segurança e estabilidade',
      'Pedidos em dia, agenda automática e estoque certo para a equipe trabalhar bem',
    ],
    svgText: {
      paper1: 'PLANILHAS',
      paper2: 'SEM ESTOQUE',
      chatAlert: 'MSG +19',
      stalledTag: 'TRAVADO',
      solved1: '✓ Agenda só',
      solved2: '✓ Estoque ok',
      solved3: '✓ Pedido pronto',
      readyBox: 'ENTREGA OK',
      codeHeader: 'pme-core.ts',
      deployReady: 'DEPLOY OK',
      returnArc: 'SISTEMA ATIVO NO BALCÃO',
    },
  },
  de: {
    ariaScene:
      'KMU-Engineering-Animation: von manuellen Engpässen zu eigenem Code, produktivem Deploy und reibungslosem Arbeitsalltag',
    pauseLabel: 'Animation pausieren',
    playLabel: 'Animation fortsetzen',
    zones: {
      pyme: 'KMU · BETRIEB & TEAM',
      code: 'EIGENER MASSGESCHNEIDERTER CODE',
      deploy: 'DEPLOY · PRODUKTION',
    },
    pills: ['Engpass', 'Eigene Lösung', 'Ergebnis'],
    statusLine: [
      'Lose Tabellen, überfüllte Chats und Lagerverzögerungen bremsen das Team aus',
      '100 % eigene Software-Architektur exakt für den realen Betriebsablauf',
      'Tests bestanden und direkter Deploy auf produktive Server ohne Reibung',
      'Klare Aufträge, automatische Termine und synchroner Bestand für ruhiges Arbeiten',
    ],
    svgText: {
      paper1: 'TABELLEN',
      paper2: 'LAGER FEHLT',
      chatAlert: 'CHAT +19',
      stalledTag: 'STAU',
      solved1: '✓ Auto-Termine',
      solved2: '✓ Bestand live',
      solved3: '✓ Bezahlt OK',
      readyBox: 'AUFTRAG OK',
      codeHeader: 'kmu-core.ts',
      deployReady: 'DEPLOY OK',
      returnArc: 'LIVE-SYSTEM IM BETRIEB',
    },
  },
  fr: {
    ariaScene:
      'Animation d’ingénierie PME : du chaos manuel au code sur mesure, au déploiement en production et au travail quotidien fluide',
    pauseLabel: 'Mettre l’animation en pause',
    playLabel: 'Reprendre l’animation',
    zones: {
      pyme: 'PME · COMPTOIR & ÉQUIPE',
      code: 'CODE PROPRIÉTAIRE SUR MESURE',
      deploy: 'DÉPLOIEMENT · PRODUCTION',
    },
    pills: ['Blocage', 'Système sur mesure', 'Résultat'],
    statusLine: [
      'Tableurs dispersés, messages saturés et retards de stock freinant l’équipe',
      'Architecture et code 100 % sur mesure adaptés au flux réel de la PME',
      'Tests validés et déploiement direct sur des serveurs prêts pour la production',
      'Commandes fluides, rendez-vous automatisés et stock à jour pour travailler sereinement',
    ],
    svgText: {
      paper1: 'TABLEURS',
      paper2: 'STOCK VIDE',
      chatAlert: 'MSG +19',
      stalledTag: 'BLOQUÉ',
      solved1: '✓ RDV auto',
      solved2: '✓ Stock à jour',
      solved3: '✓ Paiement OK',
      readyBox: 'COMMANDE OK',
      codeHeader: 'pme-core.ts',
      deployReady: 'DEPLOY OK',
      returnArc: 'SYSTÈME ACTIF EN MAGASIN',
    },
  },
  ar: {
    ariaScene:
      'رسوم توضيحية لهندسة أنظمة الأعمال: من الفوضى اليدوية إلى كتابة شيفرة مخصصة والنشر الإنتاجي وتسهيل العمل اليومي',
    pauseLabel: 'إيقاف الحركة مؤقتًا',
    playLabel: 'استئناف الحركة',
    zones: {
      pyme: 'العمل اليومي والفريق',
      code: 'شيفرة مخصصة بالكامل',
      deploy: 'النشر والإنتاج',
    },
    pills: ['المشكلة', 'النظام الخاص', 'النتيجة'],
    statusLine: [
      'جداول متفرقة ورسائل متراكمة وتأخير المخزون يعطل فريق العمل يوميًا',
      'بناء معمارية وشيفرة مخصصة 100% تلائم دورة العمل الفعلية للشركة',
      'اجتياز الاختبارات والنشر المباشر على خوادم إنتاجية جاهزة دون توقف',
      'طلبات منظمة وحجوزات تلقائية ومخزون متزامن يعمل معه الفريق بسلاسة',
    ],
    svgText: {
      paper1: 'جداول يدوية',
      paper2: 'نقص مخزون',
      chatAlert: 'رسائل +19',
      stalledTag: 'متعطل',
      solved1: '✓ حجوزات آلية',
      solved2: '✓ مخزون محدث',
      solved3: '✓ دفع جاهز',
      readyBox: 'طلب جاهز',
      codeHeader: 'core.ts',
      deployReady: 'DEPLOY OK',
      returnArc: 'النظام يعمل مباشرة بالمقر',
    },
  },
  'zh-CN': {
    ariaScene: '中小企业工程动画：从手工混乱到编写专属源码、部署上线并理顺团队日常工作',
    pauseLabel: '暂停动画',
    playLabel: '继续动画',
    zones: {
      pyme: '门店 · 业务与团队',
      code: '100% 专属源码开发',
      deploy: '部署 · 生产环境',
    },
    pills: ['业务问题', '专属系统', '实际效果'],
    statusLine: [
      '零散表格、爆满消息与库存延迟不断拖慢一线团队效率',
      '围绕真实业务流程编写 100% 专属架构与自有源码',
      '测试通过并无缝部署至生产服务器，稳定承接日常业务',
      '订单井然有序、预约自动处理、库存实时同步，团队轻松运转',
    ],
    svgText: {
      paper1: '手工表格',
      paper2: '库存失准',
      chatAlert: '消息 +19',
      stalledTag: '阻塞中',
      solved1: '✓ 自动预约',
      solved2: '✓ 实时库存',
      solved3: '✓ 支付完成',
      readyBox: '订单就绪',
      codeHeader: 'smb-core.ts',
      deployReady: 'DEPLOY OK',
      returnArc: '生产系统实时运行中',
    },
  },
}

export function resolveStoryPhase(elapsedSec: number): StoryPhase {
  const normalized = ((elapsedSec % STORY_CYCLE_SEC) + STORY_CYCLE_SEC) % STORY_CYCLE_SEC
  if (normalized < STORY_PHASE_SEC) return 0
  if (normalized < STORY_PHASE_SEC * 2) return 1
  if (normalized < STORY_PHASE_SEC * 3) return 2
  return 3
}

/** Compatibilidad hacia atrás si algún consumidor consulta el resolver anterior */
export function resolveStoryAct(elapsedSec: number): 0 | 1 | 2 {
  const phase = resolveStoryPhase(elapsedSec)
  if (phase === 0) return 0
  if (phase === 1 || phase === 2) return 1
  return 2
}

export function DevRackStoryAnimation({ lang = 'es' }: DevRackStoryAnimationProps) {
  const [elapsedSec, setElapsedSec] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  // guardrail-ok(useEffect): sincroniza preferencia de accesibilidad prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setReducedMotion(mq.matches)
      if (mq.matches) {
        setIsPlaying(false)
        setElapsedSec(13)
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // guardrail-ok(useEffect): reloj liviano de 125ms para el ciclo narrativo pausado de 20s
  useEffect(() => {
    if (!isPlaying || reducedMotion) return
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.125
        return next >= STORY_CYCLE_SEC ? 0 : next
      })
    }, 125)
    return () => window.clearInterval(timer)
  }, [isPlaying, reducedMotion])

  const phase = resolveStoryPhase(elapsedSec)
  const copy = COPY_BY_LANG[resolveStoryLocale(lang)]
  const pausedClass = !isPlaying || reducedMotion ? 'pyme-story-paused' : ''

  const isChaos = phase === 0
  const isCoding = phase === 1
  const isDeploying = phase === 2
  const isSolved = phase === 3

  return (
    <div
      className={`pyme-story-root relative flex w-full flex-col justify-between overflow-hidden rounded-xl border border-[#cbd5e1]/90 bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9]/85 p-2.5 shadow-xs sm:p-3 ${pausedClass}`}
      aria-label={copy.ariaScene}
    >
      <style>{`
        @keyframes pymePaperShakeA {
          0%, 100% { transform: translate(0px, 0px) rotate(-5deg); }
          50% { transform: translate(-2px, -4px) rotate(-11deg); }
        }
        @keyframes pymePaperShakeB {
          0%, 100% { transform: translate(0px, 0px) rotate(5deg); }
          50% { transform: translate(2px, -4px) rotate(11deg); }
        }
        @keyframes pymeAlertBounce {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-3.5px) scale(1.04); }
        }
        @keyframes pymeWorkerStress {
          0%, 100% { transform: translateY(0px) rotate(-1.8deg); }
          50% { transform: translateY(1.2px) rotate(2deg); }
        }
        @keyframes pymeWorkerHappy {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        @keyframes pymeBoxSlide {
          0% { transform: translateX(-8px); opacity: 0.35; }
          25% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateX(22px); opacity: 0.3; }
        }
        @keyframes pymeCheckFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        @keyframes pymeDevHandL {
          0%, 100% { transform: translate(0px, 0px); }
          50% { transform: translate(2px, -3.5px); }
        }
        @keyframes pymeDevHandR {
          0%, 100% { transform: translate(0px, -3px); }
          50% { transform: translate(-2px, 0.5px); }
        }
        @keyframes pymeDevNod {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(1.4px) rotate(1.8deg); }
        }
        @keyframes pymeCodeGrow {
          0% { transform: scaleX(0.3); opacity: 0.65; }
          55% { transform: scaleX(1); opacity: 1; }
          100% { transform: scaleX(0.88); opacity: 0.92; }
        }
        @keyframes pymePacketRight {
          0% { transform: translateX(0px); opacity: 0; }
          18% { opacity: 1; }
          82% { opacity: 1; }
          100% { transform: translateX(48px); opacity: 0; }
        }
        @keyframes pymeReturnSweep {
          0% { stroke-dashoffset: 36; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes pymeRadarRing {
          0% { transform: scale(0.75); opacity: 0.85; }
          100% { transform: scale(1.7); opacity: 0; }
        }
        @keyframes pymeSteamUp {
          0% { opacity: 0; transform: translateY(4px); }
          45% { opacity: 0.75; }
          100% { opacity: 0; transform: translateY(-8px); }
        }
        @keyframes pymeLedBlink {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 1; }
        }
        @keyframes pymeStampIn {
          0% { opacity: 0; transform: translateY(3px); letter-spacing: 0.06em; }
          100% { opacity: 1; transform: translateY(0); letter-spacing: 0; }
        }
        @keyframes pymeConveyor {
          to { background-position: 18px 0; }
        }
        .pyme-status-readout {
          animation: pymeStampIn 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
          text-shadow: 0 1px 0 rgba(255,255,255,.8);
        }
        .pyme-machine-track {
          background-image: repeating-linear-gradient(90deg, #047857 0 8px, #10b981 8px 13px, transparent 13px 18px);
          background-size: 18px 100%;
          animation: pymeConveyor 1.2s linear infinite;
        }
        .pyme-machine-track[data-active='false'] { background: #dbe3eb; animation: none; }
        .pyme-machine-step[data-active='true'] { box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 1px 3px rgba(15,23,42,.12); }
        .pyme-paper-a { animation: pymePaperShakeA 0.85s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .pyme-paper-b { animation: pymePaperShakeB 0.95s ease-in-out 0.15s infinite; transform-box: fill-box; transform-origin: center; }
        .pyme-alert-pop { animation: pymeAlertBounce 0.75s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .pyme-worker-stress { animation: pymeWorkerStress 0.9s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom center; }
        .pyme-worker-happy { animation: pymeWorkerHappy 1.1s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom center; }
        .pyme-box-glide { animation: pymeBoxSlide 1.8s ease-in-out infinite; }
        .pyme-check-1 { animation: pymeCheckFloat 1.6s ease-in-out infinite; }
        .pyme-check-2 { animation: pymeCheckFloat 1.6s ease-in-out 0.35s infinite; }
        .pyme-check-3 { animation: pymeCheckFloat 1.6s ease-in-out 0.7s infinite; }
        .pyme-hand-l { animation: pymeDevHandL 0.28s ease-in-out infinite; }
        .pyme-hand-r { animation: pymeDevHandR 0.28s ease-in-out infinite; }
        .pyme-dev-nod { animation: pymeDevNod 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom center; }
        .pyme-code-1 { animation: pymeCodeGrow 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: left center; }
        .pyme-code-2 { animation: pymeCodeGrow 1.8s ease-in-out 0.3s infinite; transform-box: fill-box; transform-origin: left center; }
        .pyme-code-3 { animation: pymeCodeGrow 1.6s ease-in-out 0.6s infinite; transform-box: fill-box; transform-origin: left center; }
        .pyme-pkt-a1 { animation: pymePacketRight 0.95s linear infinite; }
        .pyme-pkt-a2 { animation: pymePacketRight 0.95s linear 0.48s infinite; }
        .pyme-pkt-b1 { animation: pymePacketRight 0.78s linear infinite; }
        .pyme-pkt-b2 { animation: pymePacketRight 0.78s linear 0.39s infinite; }
        .pyme-return-arc { animation: pymeReturnSweep 1.1s linear infinite; }
        .pyme-radar { animation: pymeRadarRing 1.6s ease-out infinite; transform-box: fill-box; transform-origin: center; }
        .pyme-steam-1 { animation: pymeSteamUp 2.1s ease-out infinite; }
        .pyme-steam-2 { animation: pymeSteamUp 2.1s ease-out 0.95s infinite; }
        .pyme-led-1 { animation: pymeLedBlink 0.9s ease-in-out infinite; }
        .pyme-led-2 { animation: pymeLedBlink 0.9s ease-in-out 0.3s infinite; }
        .pyme-led-3 { animation: pymeLedBlink 0.9s ease-in-out 0.6s infinite; }
        .pyme-story-paused * { animation-play-state: paused !important; }
        @media (prefers-reduced-motion: reduce) {
          .pyme-story-root * { animation: none !important; }
        }
      `}</style>

      {/* Tres etapas simples; el sistema propio agrupa creación y publicación en producción. */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <StretchyPillTabs
          ariaLabel={copy.ariaScene}
          activeId={(phase === 0 ? '0' : phase === 3 ? '2' : '1') as '0' | '1' | '2'}
          onSelect={(id) => setElapsedSec(Number(id) * STORY_PHASE_SEC + 0.2)}
          items={([0, 1, 2] as const).map((idx) => ({
            id: String(idx) as '0' | '1' | '2' | '3',
            label: copy.pills[idx],
            pillBgClass:
              idx === 0
                ? 'bg-[#d97706]'
                : idx === 1
                  ? 'bg-[#2563eb]'
                  : idx === 2
                    ? 'bg-[#0284c7]'
                    : 'bg-[#047857]',
            activeTextClass: 'text-white',
          }))}
          containerClassName="inline-flex flex-wrap items-center gap-0.5 rounded-full border border-[#cbd5e1]/80 bg-white/85 p-0.5"
          buttonClassName="rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap cursor-pointer sm:px-2.5 sm:text-[11px]"
          inactiveButtonClassName="text-[#64748b] hover:text-[#0f172a] transition-colors"
          radiusPx={999}
        />

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? copy.pauseLabel : copy.playLabel}
            title={isPlaying ? copy.pauseLabel : copy.playLabel}
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#cbd5e1] bg-white text-[#334155] transition-colors hover:border-[#94a3b8] hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#047857]"
          >
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          </button>
        )}
      </div>

      {/* Escenario Panorámico Vectorial con separación limpia de carriles espaciales */}
      <svg
        viewBox="0 0 740 190"
        className="block h-[152px] w-full sm:h-[172px] lg:h-[180px]"
        role="img"
        aria-label={copy.statusLine[phase]}
      >
        {/* Lienzo arquitectónico */}
        <rect
          x="1"
          y="1"
          width="738"
          height="188"
          rx="10"
          fill="#ffffff"
          stroke="#e2e8f0"
          strokeWidth="1.5"
        />

        {/* Banda de encabezados de las 3 estaciones (y: 1..24) */}
        <line x1="12" y1="24" x2="728" y2="24" stroke="#f1f5f9" strokeWidth="1.2" />
        <line x1="256" y1="8" x2="256" y2="180" stroke="#f1f5f9" strokeWidth="1.5" />
        <line x1="520" y1="8" x2="520" y2="180" stroke="#f1f5f9" strokeWidth="1.5" />

        <text
          x="18"
          y="16.5"
          fill={isSolved ? '#047857' : isChaos ? '#b45309' : '#475569'}
          fontSize="7.8"
          fontFamily="monospace"
          fontWeight="700"
        >
          {copy.zones.pyme}
        </text>
        <text
          x="268"
          y="16.5"
          fill={isCoding ? '#1d4ed8' : '#0f172a'}
          fontSize="7.8"
          fontFamily="monospace"
          fontWeight="700"
        >
          {copy.zones.code}
        </text>
        <text
          x="532"
          y="16.5"
          fill={isDeploying || isSolved ? '#047857' : '#475569'}
          fontSize="7.8"
          fontFamily="monospace"
          fontWeight="700"
        >
          {copy.zones.deploy}
        </text>

        {/* === CARRIL AÉREO EXCLUSIVO (y: 26..48): DEPLOY CLOUD -> IMPACTO EN LA PYME === */}
        <g opacity={isDeploying || isSolved ? 1 : 0.28}>
          <path
            d="M 642 52 C 555 27, 230 27, 132 52"
            fill="none"
            stroke={isSolved ? '#047857' : isDeploying ? '#0284c7' : '#cbd5e1'}
            strokeWidth={isDeploying || isSolved ? '2.2' : '1.4'}
            strokeDasharray="6 6"
            className={isDeploying || isSolved ? 'pyme-return-arc' : ''}
          />
          {(isDeploying || isSolved) && (
            <g transform="translate(388, 27)">
              <rect
                x="-84"
                y="0"
                width="168"
                height="14"
                rx="7"
                fill={isSolved ? '#ecfdf5' : '#f0f9ff'}
                stroke={isSolved ? '#10b981' : '#38bdf8'}
                strokeWidth="1"
              />
              <text
                x="0"
                y="9.8"
                textAnchor="middle"
                fill={isSolved ? '#047857' : '#0369a1'}
                fontSize="7.2"
                fontFamily="monospace"
                fontWeight="700"
              >
                {copy.svgText.returnArc}
              </text>
            </g>
          )}
        </g>

        {/* ===================================================================== */}
        {/* ZONA 1 (Izquierda): LA PYME Y SU GENTE DE TRABAJO (x: 14 -> 248)      */}
        {/* ===================================================================== */}
        <g>
          {isSolved && (
            <rect x="12" y="46" width="236" height="134" rx="8" fill="#ecfdf5" opacity="0.55" />
          )}

          {/* Estantería de mercadería / insumos de trabajo */}
          <g transform="translate(18, 66)">
            <rect
              x="0"
              y="0"
              width="44"
              height="80"
              rx="3"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="1.3"
            />
            <line x1="0" y1="27" x2="44" y2="27" stroke="#cbd5e1" strokeWidth="1.3" />
            <line x1="0" y1="54" x2="44" y2="54" stroke="#cbd5e1" strokeWidth="1.3" />
            <rect
              x="4"
              y="8"
              width="15"
              height="16"
              rx="2"
              fill={isChaos ? '#fed7aa' : '#e2e8f0'}
              stroke={isChaos ? '#d97706' : '#64748b'}
              strokeWidth="1.2"
            />
            <rect
              x="23"
              y={isChaos ? '11' : '8'}
              width="16"
              height={isChaos ? '13' : '16'}
              rx="2"
              fill={isSolved ? '#d1fae5' : '#e2e8f0'}
              stroke={isSolved ? '#047857' : '#64748b'}
              strokeWidth="1.2"
            />
            <rect
              x="5"
              y="35"
              width="16"
              height="16"
              rx="2"
              fill={isSolved ? '#d1fae5' : '#f1f5f9'}
              stroke={isSolved ? '#047857' : '#64748b'}
              strokeWidth="1.2"
            />
            {!isChaos && (
              <rect
                x="25"
                y="35"
                width="14"
                height="16"
                rx="2"
                fill={isSolved ? '#a7f3d0' : '#e2e8f0'}
                stroke={isSolved ? '#047857' : '#64748b'}
                strokeWidth="1.2"
              />
            )}
            <circle
              cx="38"
              cy="5.5"
              r="2.5"
              fill={isSolved ? '#10b981' : isChaos ? '#ef4444' : '#f59e0b'}
              className="pyme-led-1"
            />
          </g>

          {/* Persona 1: Encargada / Dueña PyME detrás del mostrador */}
          <g transform="translate(0, 16)">
            <g className={isSolved ? 'pyme-worker-happy' : isChaos ? 'pyme-worker-stress' : ''}>
              <path d="M78 128 C78 106, 85 97, 96 97 C107 97, 114 106, 114 128 Z" fill="#1e293b" />
              <rect
                x="87"
                y="105"
                width="18"
                height="21"
                rx="2"
                fill={isSolved ? '#047857' : '#475569'}
              />
              <circle cx="96" cy="82" r="11.5" fill="#fde68a" stroke="#0f172a" strokeWidth="1.6" />
              <path d="M84.5 80 C84.5 67, 107.5 67, 107.5 80" fill="#0f172a" />
              <circle cx="83.5" cy="75" r="3.8" fill="#0f172a" />
              <circle cx="92" cy="81" r="1.3" fill="#0f172a" />
              <circle cx="100" cy="81" r="1.3" fill="#0f172a" />
              {isSolved ? (
                <path
                  d="M91.5 85.5 Q96 89.5 100.5 85.5"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ) : isChaos ? (
                <path
                  d="M92 87.5 Q96 84 100 87.5"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ) : (
                <line
                  x1="92.5"
                  y1="86.5"
                  x2="99.5"
                  y2="86.5"
                  stroke="#0f172a"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              )}

              {isChaos ? (
                <g>
                  <path
                    d="M81 105 L74 86"
                    stroke="#1e293b"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M111 105 L118 86"
                    stroke="#1e293b"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                  <path d="M113 70 Q116 75 113 77 Q110 75 113 70 Z" fill="#38bdf8" />
                </g>
              ) : isSolved ? (
                <g>
                  <path
                    d="M81 106 L72 94"
                    stroke="#1e293b"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M111 105 L128 113"
                    stroke="#1e293b"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <path
                  d="M110 107 L126 118"
                  stroke="#1e293b"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              )}
            </g>
          </g>

          {/* Terminal / Pantalla del Mostrador PyME */}
          <g transform="translate(124, 112)">
            <rect
              x="0"
              y="0"
              width="38"
              height="26"
              rx="3.5"
              fill="#0f172a"
              stroke={isSolved ? '#10b981' : isChaos ? '#ef4444' : '#475569'}
              strokeWidth="1.6"
            />
            {isChaos ? (
              <g>
                <line
                  x1="7"
                  y1="8"
                  x2="31"
                  y2="8"
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="7"
                  y1="13.5"
                  x2="24"
                  y2="13.5"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <text
                  x="19"
                  y="22"
                  textAnchor="middle"
                  fill="#fca5a5"
                  fontSize="5.8"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  ERR!
                </text>
              </g>
            ) : isSolved ? (
              <g>
                <rect x="6" y="6" width="26" height="3.8" rx="1.5" fill="#34d399" />
                <rect x="6" y="12.5" width="18" height="3.5" rx="1.5" fill="#a7f3d0" />
                <circle cx="29.5" cy="18.5" r="3.8" fill="#047857" />
                <path
                  d="M27.6 18.5 L29 20 L31.6 17"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g>
                <rect x="6" y="8" width="24" height="3.5" rx="1.5" fill="#38bdf8" />
                <rect x="6" y="14.5" width="17" height="3.5" rx="1.5" fill="#94a3b8" />
              </g>
            )}
            <rect x="15" y="26" width="8" height="5" fill="#475569" />
          </g>

          {/* Persona 2: Trabajador / Operario recibiendo pedido (Outer translate separado de inner CSS class) */}
          <g transform="translate(198, 86)">
            <g className={isSolved ? 'pyme-worker-happy' : ''}>
              <path d="M11 10 C11 2, 31 2, 31 10 Z" fill={isSolved ? '#047857' : '#334155'} />
              <line
                x1="7"
                y1="10"
                x2="25"
                y2="10"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="21" cy="17" r="10" fill="#fed7aa" stroke="#0f172a" strokeWidth="1.5" />
              <circle cx="17.5" cy="16.5" r="1.2" fill="#0f172a" />
              <circle cx="24" cy="16.5" r="1.2" fill="#0f172a" />
              {isSolved ? (
                <path
                  d="M17.5 21 Q21 24.5 25 21"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ) : (
                <line
                  x1="18"
                  y1="21.5"
                  x2="24"
                  y2="21.5"
                  stroke="#0f172a"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              )}
              <path d="M7 57 C7 38, 12.5 30, 21 30 C29.5 30, 35 38, 35 57 Z" fill="#334155" />
              {isSolved ? (
                <path d="M32 38 L41 26" stroke="#334155" strokeWidth="3.8" strokeLinecap="round" />
              ) : (
                <path d="M9 40 L-1 47" stroke="#334155" strokeWidth="3.6" strokeLinecap="round" />
              )}
            </g>
          </g>

          {/* Mostrador Principal de la PyME */}
          <rect
            x="70"
            y="143"
            width="170"
            height="8.5"
            rx="3"
            fill="#cbd5e1"
            stroke="#64748b"
            strokeWidth="1.3"
          />
          <rect
            x="76"
            y="151.5"
            width="158"
            height="23"
            rx="2"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="1.2"
          />

          {/* Paquete / Pedido sobre el mostrador (Outer translate separado de inner CSS class) */}
          {isSolved ? (
            <g transform="translate(166, 124)">
              <g className="pyme-box-glide">
                <rect
                  x="0"
                  y="0"
                  width="32"
                  height="18"
                  rx="2.5"
                  fill="#d1fae5"
                  stroke="#047857"
                  strokeWidth="1.5"
                />
                <line x1="0" y1="6.5" x2="32" y2="6.5" stroke="#047857" strokeWidth="1.1" />
                <text
                  x="16"
                  y="14.8"
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="5.4"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {copy.svgText.readyBox}
                </text>
              </g>
            </g>
          ) : (
            <g transform="translate(168, 125)">
              <rect
                x="0"
                y="0"
                width="30"
                height="17"
                rx="2.5"
                fill={isChaos ? '#fee2e2' : '#fef3c7'}
                stroke={isChaos ? '#dc2626' : '#d97706'}
                strokeWidth="1.4"
              />
              <text
                x="15"
                y="11.5"
                textAnchor="middle"
                fill={isChaos ? '#991b1b' : '#92400e'}
                fontSize="5.4"
                fontFamily="monospace"
                fontWeight="700"
              >
                {copy.svgText.stalledTag}
              </text>
            </g>
          )}

          {/* TARJETAS FLOTANTES EN LA PYME (Outer translate separado de inner CSS class para cero solapamiento) */}
          {(isChaos || isCoding) && (
            <g opacity={isChaos ? 1 : 0.55}>
              <g transform="translate(68, 55)">
                <g className="pyme-paper-a">
                  <rect
                    x="0"
                    y="0"
                    width="48"
                    height="15"
                    rx="3"
                    fill="#fffbeb"
                    stroke="#d97706"
                    strokeWidth="1.3"
                  />
                  <text
                    x="24"
                    y="10.2"
                    textAnchor="middle"
                    fill="#92400e"
                    fontSize="6.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {copy.svgText.paper1}
                  </text>
                </g>
              </g>
              <g transform="translate(124, 52)">
                <g className="pyme-alert-pop">
                  <rect
                    x="0"
                    y="0"
                    width="50"
                    height="15"
                    rx="7.5"
                    fill="#fef2f2"
                    stroke="#ef4444"
                    strokeWidth="1.4"
                  />
                  <text
                    x="25"
                    y="10.2"
                    textAnchor="middle"
                    fill="#b91c1c"
                    fontSize="6.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {copy.svgText.chatAlert}
                  </text>
                </g>
              </g>
              <g transform="translate(142, 74)">
                <g className="pyme-paper-b">
                  <rect
                    x="0"
                    y="0"
                    width="54"
                    height="15"
                    rx="3"
                    fill="#fff7ed"
                    stroke="#ea580c"
                    strokeWidth="1.3"
                  />
                  <text
                    x="27"
                    y="10.2"
                    textAnchor="middle"
                    fill="#9a3412"
                    fontSize="6"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {copy.svgText.paper2}
                  </text>
                </g>
              </g>
            </g>
          )}

          {isSolved && (
            <g>
              <g transform="translate(68, 52)">
                <g className="pyme-check-1">
                  <rect x="0" y="0" width="66" height="15.5" rx="7.8" fill="#047857" />
                  <text
                    x="33"
                    y="10.4"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="6.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {copy.svgText.solved1}
                  </text>
                </g>
              </g>
              <g transform="translate(140, 52)">
                <g className="pyme-check-2">
                  <rect x="0" y="0" width="64" height="15.5" rx="7.8" fill="#0f172a" />
                  <text
                    x="32"
                    y="10.4"
                    textAnchor="middle"
                    fill="#34d399"
                    fontSize="6.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {copy.svgText.solved2}
                  </text>
                </g>
              </g>
              <g transform="translate(128, 74)">
                <g className="pyme-check-3">
                  <rect
                    x="0"
                    y="0"
                    width="66"
                    height="15"
                    rx="7.5"
                    fill="#ffffff"
                    stroke="#047857"
                    strokeWidth="1.3"
                  />
                  <text
                    x="33"
                    y="10.2"
                    textAnchor="middle"
                    fill="#047857"
                    fontSize="6.2"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {copy.svgText.solved3}
                  </text>
                </g>
              </g>
            </g>
          )}
        </g>

        {/* === CONECTOR A: PROBLEMA PYME -> CREAR EL CÓDIGO === */}
        <g>
          <path
            d="M 244 118 L 294 118"
            fill="none"
            stroke={isCoding || isChaos ? '#2563eb' : '#94a3b8'}
            strokeWidth="2.2"
            strokeDasharray="4 4"
          />
          <circle cx="245" cy="118" r="3.4" fill="#d97706" className="pyme-pkt-a1" />
          <circle cx="245" cy="118" r="2.7" fill="#2563eb" className="pyme-pkt-a2" />
        </g>

        {/* ===================================================================== */}
        {/* ZONA 2 (Centro): CREAR EL CÓDIGO PROPIO (x: 268 -> 508)               */}
        {/* ===================================================================== */}
        <g transform="translate(0, 14)">
          <line
            x1="272"
            y1="148"
            x2="506"
            y2="148"
            stroke="#94a3b8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Taza de café / mate con vapor continuo */}
          <g transform="translate(278, 129)">
            <rect
              x="0"
              y="5"
              width="13"
              height="13"
              rx="2.5"
              fill="#f8fafc"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <path d="M13 8 C17 8, 17 15, 13 15" fill="none" stroke="#334155" strokeWidth="1.5" />
            <path
              className="pyme-steam-1"
              d="M4 3 Q6 -1 4 -5"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path
              className="pyme-steam-2"
              d="M9 3 Q11 -1 9 -5"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>

          {/* Arquitecto de Software creando el código */}
          <g>
            <path
              d="M300 147 C300 121, 307 110, 320 110 C333 110, 340 121, 340 147 Z"
              fill="#0f172a"
            />
            <rect x="315" y="122" width="10" height="3.5" rx="1.5" fill="#10b981" />

            <g className="pyme-dev-nod">
              <path
                d="M306 91 C306 76, 334 76, 334 91"
                fill="none"
                stroke="#047857"
                strokeWidth="2.8"
              />
              <circle cx="320" cy="92" r="13" fill="#fde68a" stroke="#0f172a" strokeWidth="1.6" />
              <rect x="304" y="87" width="4" height="9" rx="1.8" fill="#0f172a" />
              <rect x="332" y="87" width="4" height="9" rx="1.8" fill="#0f172a" />
              <rect
                x="312"
                y="89"
                width="6.8"
                height="4.8"
                rx="1.2"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="1.3"
              />
              <rect
                x="321.2"
                y="89"
                width="6.8"
                height="4.8"
                rx="1.2"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="1.3"
              />
              <line x1="318.8" y1="91.4" x2="321.2" y2="91.4" stroke="#0f172a" strokeWidth="1.3" />
              <path
                d={isSolved ? 'M315 98.5 Q320 103 325 98.5' : 'M316 99 Q320 101 324 99'}
                fill="none"
                stroke="#0f172a"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>

            <circle
              cx="344"
              cy="142"
              r="3.6"
              fill="#fde68a"
              stroke="#0f172a"
              strokeWidth="1.4"
              className="pyme-hand-l"
            />
            <circle
              cx="355"
              cy="142"
              r="3.6"
              fill="#fde68a"
              stroke="#0f172a"
              strokeWidth="1.4"
              className="pyme-hand-r"
            />
          </g>

          {/* Notebook secundaria abierta */}
          <g transform="translate(344, 123)">
            <path d="M4 0 L34 0 L38 21 L0 21 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <rect x="7" y="5" width="14" height="2.4" rx="1" fill="#34d399" />
            <rect x="7" y="10" width="21" height="2.4" rx="1" fill="#38bdf8" />
            <rect x="7" y="15" width="16" height="2.4" rx="1" fill="#fbbf24" />
            <rect x="-3" y="21" width="44" height="3.5" rx="1.5" fill="#64748b" />
          </g>

          {/* Monitor Ultrawide Principal: Editor de Código + Módulos PyME en vivo */}
          <g transform="translate(376, 46)">
            <rect
              x="0"
              y="0"
              width="126"
              height="82"
              rx="6"
              fill="#0f172a"
              stroke={isCoding ? '#2563eb' : isSolved ? '#047857' : '#334155'}
              strokeWidth="2"
            />
            <rect x="2" y="2" width="122" height="14" rx="4" fill="#1e293b" />
            <circle cx="9" cy="9" r="2" fill="#ef4444" />
            <circle cx="16" cy="9" r="2" fill="#f59e0b" />
            <circle cx="23" cy="9" r="2" fill="#10b981" />
            <text
              x="118"
              y="11.5"
              textAnchor="end"
              fill="#93c5fd"
              fontSize="6.8"
              fontFamily="monospace"
              fontWeight="700"
            >
              {copy.svgText.codeHeader}
            </text>

            <rect
              x="8"
              y="23"
              width="38"
              height="3.6"
              rx="1.8"
              fill="#34d399"
              className="pyme-code-1"
            />
            <rect
              x="8"
              y="32"
              width="56"
              height="3.6"
              rx="1.8"
              fill="#38bdf8"
              className="pyme-code-2"
            />
            <rect
              x="14"
              y="41"
              width="46"
              height="3.6"
              rx="1.8"
              fill="#fbbf24"
              className="pyme-code-3"
            />
            <rect
              x="14"
              y="50"
              width="50"
              height="3.6"
              rx="1.8"
              fill="#cbd5e1"
              className="pyme-code-1"
            />
            <rect
              x="8"
              y="59"
              width="28"
              height="3.6"
              rx="1.8"
              fill="#a78bfa"
              className="pyme-code-2"
            />
            <rect x="40" y="58.5" width="2.5" height="5" fill="#34d399" className="pyme-led-1" />

            <rect
              x="73"
              y="21"
              width="45"
              height="43"
              rx="4"
              fill="#1e293b"
              stroke="#334155"
              strokeWidth="1"
            />
            <rect
              x="78"
              y="26"
              width="35"
              height="8"
              rx="2"
              fill={isSolved || isDeploying ? '#047857' : '#2563eb'}
            />
            <rect x="78" y="38" width="15" height="10" rx="2" fill="#334155" />
            <rect x="97" y="38" width="16" height="10" rx="2" fill="#334155" />
            <rect x="78" y="52" width="35" height="8" rx="2" fill="#0f172a" />
            <circle cx="108" cy="56" r="2.2" fill="#34d399" className="pyme-led-2" />

            <rect x="8" y="69" width="110" height="6.8" rx="3.4" fill="#1e293b" />
            <rect
              x="8"
              y="69"
              width={isChaos ? '42' : isCoding ? '82' : '110'}
              height="6.8"
              rx="3.4"
              fill={isDeploying || isSolved ? '#10b981' : '#3b82f6'}
            />

            <rect x="55" y="82" width="16" height="14" fill="#475569" />
            <rect x="41" y="96" width="44" height="4" rx="2" fill="#64748b" />
          </g>
        </g>

        {/* === CONECTOR B: CÓDIGO -> DEPLOY A PRODUCCIÓN === */}
        <g>
          <path
            d="M 506 106 L 558 106"
            fill="none"
            stroke={isDeploying || isSolved ? '#047857' : '#64748b'}
            strokeWidth="2.4"
            strokeDasharray="4 4"
          />
          <circle cx="508" cy="106" r="3.8" fill="#10b981" className="pyme-pkt-b1" />
          <circle cx="508" cy="106" r="3" fill="#38bdf8" className="pyme-pkt-b2" />
        </g>

        {/* ===================================================================== */}
        {/* ZONA 3 (Derecha): DEPLOY & INFRAESTRUCTURA PRODUCTIVA (x: 534 -> 726) */}
        {/* ===================================================================== */}
        <g>
          {/* Nodo Edge irradiando señal hacia la PyME */}
          <g transform="translate(642, 54)">
            <circle
              cx="0"
              cy="0"
              r="8.5"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.5"
              className="pyme-radar"
            />
            <circle cx="0" cy="0" r="4.2" fill={isDeploying || isSolved ? '#047857' : '#64748b'} />
          </g>

          {/* Rack Productivo 3U + Telemetría en Vivo */}
          <g transform="translate(558, 66)">
            <rect
              x="0"
              y="0"
              width="164"
              height="104"
              rx="7"
              fill="#0f172a"
              stroke={isDeploying || isSolved ? '#10b981' : '#334155'}
              strokeWidth="1.8"
            />

            <g transform="translate(8, 10)">
              <rect x="0" y="0" width="82" height="23" rx="3.5" fill="#1e293b" />
              <circle cx="9" cy="11.5" r="3" fill="#10b981" className="pyme-led-1" />
              <rect x="18" y="9" width="32" height="5" rx="2" fill="#475569" />
              <text
                x="76"
                y="14"
                textAnchor="end"
                fill="#e2e8f0"
                fontSize="7.2"
                fontFamily="monospace"
                fontWeight="700"
              >
                API
              </text>

              <rect x="0" y="30" width="82" height="23" rx="3.5" fill="#1e293b" />
              <circle
                cx="9"
                cy="41.5"
                r="3"
                fill={isChaos ? '#f59e0b' : '#10b981'}
                className="pyme-led-2"
              />
              <rect x="18" y="39" width="38" height="5" rx="2" fill="#475569" />
              <text
                x="76"
                y="44"
                textAnchor="end"
                fill="#e2e8f0"
                fontSize="7.2"
                fontFamily="monospace"
                fontWeight="700"
              >
                DB
              </text>

              <rect x="0" y="60" width="82" height="23" rx="3.5" fill="#1e293b" />
              <circle
                cx="9"
                cy="71.5"
                r="3"
                fill={isDeploying || isSolved ? '#34d399' : '#38bdf8'}
                className="pyme-led-3"
              />
              <rect x="18" y="69" width="28" height="5" rx="2" fill="#475569" />
              <text
                x="76"
                y="74"
                textAnchor="end"
                fill="#e2e8f0"
                fontSize="7.2"
                fontFamily="monospace"
                fontWeight="700"
              >
                SSL
              </text>
            </g>

            <g transform="translate(96, 10)">
              <rect
                x="0"
                y="0"
                width="60"
                height="84"
                rx="4"
                fill="#111827"
                stroke="#1e293b"
                strokeWidth="1.2"
              />
              <text
                x="30"
                y="14"
                textAnchor="middle"
                fill="#34d399"
                fontSize="6.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {copy.svgText.deployReady}
              </text>
              <polyline
                points="6,50 16,46 24,48 34,32 44,35 54,23"
                fill="none"
                stroke="#34d399"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="54" cy="23" r="2.8" fill="#34d399" className="pyme-led-1" />

              <rect x="8" y="61" width="44" height="4.5" rx="2" fill="#1e293b" />
              <rect
                x="8"
                y="61"
                width={isSolved ? '42' : '32'}
                height="4.5"
                rx="2"
                fill="#10b981"
              />
              <rect x="8" y="70" width="44" height="4.5" rx="2" fill="#1e293b" />
              <rect
                x="8"
                y="70"
                width={isSolved ? '39' : '28'}
                height="4.5"
                rx="2"
                fill="#38bdf8"
              />
            </g>
          </g>
        </g>
      </svg>

      {/* Pie narrativo limpio (sin etiquetas internas ni contadores debug) + hilo de progreso continuo */}
      <div
        className={`mt-2 rounded-lg border px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] ${phase === 0 ? 'border-[#f2d4ae] bg-[#fffaf3]' : phase === 3 ? 'border-[#b8dfce] bg-[#f2fbf6]' : 'border-[#cbd9e8] bg-[#f5f9fd]'}`}
      >
        <p
          key={phase}
          className="pyme-status-readout line-clamp-2 text-[11.5px] leading-snug font-semibold text-[#26364a] sm:line-clamp-1 sm:text-[12px]"
          aria-live="off"
        >
          {copy.statusLine[phase]}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1" aria-hidden="true">
          {[0, 1, 2].map((step) => {
            const activeStep = phase === 0 ? 0 : phase === 3 ? 2 : 1
            return (
              <span
                key={step}
                className={`pyme-machine-step h-1 overflow-hidden rounded-sm border border-black/[0.04] ${step <= activeStep ? 'bg-[#dceee6]' : 'bg-[#e7ecf1]'}`}
                data-active={step === activeStep}
              >
                {step === activeStep && (
                  <span className="pyme-machine-track block h-full w-full rounded-sm" />
                )}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
