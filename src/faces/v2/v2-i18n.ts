/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Argentina Business Hours (Mon–Fri, 08:00–18:00 ART / America/Argentina/Buenos_Aires)
 * + Scoped 7-language dictionary for V2 Cloud Utility (es, en, pt-BR, de, fr, ar, zh-CN).
 */

export type V2Lang = 'es' | 'en' | 'pt-BR' | 'de' | 'fr' | 'ar' | 'zh-CN'

export const V2_LANGUAGES: readonly { code: V2Lang; label: string; short: string }[] = [
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'pt-BR', label: 'Português (BR)', short: 'PT' },
  { code: 'de', label: 'Deutsch', short: 'DE' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'ar', label: 'العربية', short: 'AR' },
  { code: 'zh-CN', label: '简体中文', short: 'ZH' },
] as const

export function normalizeV2Lang(raw: string | null | undefined): V2Lang {
  if (!raw) return 'es'
  const match = V2_LANGUAGES.find((item) => item.code.toLowerCase() === raw.toLowerCase())
  if (match) return match.code
  const prefix = raw.split('-')[0]?.toLowerCase()
  if (prefix === 'en') return 'en'
  if (prefix === 'pt') return 'pt-BR'
  if (prefix === 'de') return 'de'
  if (prefix === 'fr') return 'fr'
  if (prefix === 'ar') return 'ar'
  if (prefix === 'zh') return 'zh-CN'
  return 'es'
}

export interface ArtDeskStatus {
  isOpen: boolean
  artTimeFormatted: string
  dayIndex: number // 0 = Sun, 1 = Mon ... 6 = Sat
  hourArt: number
}

/**
 * Evaluates whether the ExePaginasWeb Engineering Desk is currently open:
 * Monday to Friday, 08:00 to 17:59 America/Argentina/Buenos_Aires (ART / UTC-3).
 */
export function getArgentinaDeskStatus(now: Date = new Date()): ArtDeskStatus {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now)

  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon'
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '09'
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '00'

  const dayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  }

  const dayIndex = dayMap[weekdayStr] ?? 1
  const hourArt = Number.parseInt(hourStr, 10) % 24
  const isWeekday = dayIndex >= 1 && dayIndex <= 5
  const isBusinessHour = hourArt >= 8 && hourArt < 18

  return {
    isOpen: isWeekday && isBusinessHour,
    artTimeFormatted: `${String(hourArt).padStart(2, '0')}:${minuteStr} ART`,
    dayIndex,
    hourArt,
  }
}

export interface V2Copy {
  brandSuffix: string
  switchVersion: string
  ctaActivate: string
  ctaShort: string
  linuxBadge: string
  linuxExploreBtn: string
  architectBadge: string
  heroTitle: string
  heroSubtitle: string
  deskOpenBadge: string
  deskClosedBadge: string
  deskHoursRule: string
  deskClosedNotice: string
  deskOpenNotice: string
  btnVerifyStatus: string
  btnVerifying: string
  btnRequestPrefix: string
  btnReserveSlot: string
  colRecommended: string
  colSelected: string
  colActiveLabel: string
  colCompareLabel: string
  matrixHeaderCol: string
  matrixDeliveryRow: string
  slaBannerLabel: string
  slaCopy: string
  copyBriefBtn: string
  copyBriefDone: string
  footerPrivacy: string
  footerTerms: string
  footerClassic: string
  footerRights: string
  rows: {
    sslEdge: string
    seoSchema: string
    whatsappFunnel: string
    payments: string
    adminPanel: string
    sourceCode: string
    latency: string
  }
  rowTooltips: {
    sslEdge: string
    seoSchema: string
    whatsappFunnel: string
    payments: string
    adminPanel: string
    sourceCode: string
    latency: string
  }
  plans: Record<
    string,
    {
      name: string
      tagline: string
      deliveryTime: string
      availability: string
      highlights: readonly [string, string, string]
    }
  >
}

export const V2_COPY: Record<V2Lang, V2Copy> = {
  es: {
    brandSuffix: 'Cloud Utility',
    switchVersion: 'Cambiar versión',
    ctaActivate: 'Activar Servicio',
    ctaShort: 'Contactar',
    linuxBadge: '¡PROBALO! · $0 Licencias',
    linuxExploreBtn: 'Explorar Terminales Linux POS (/linux)',
    architectBadge:
      'Exequiel Echevarría · Software & Web Architect · 100% Código Propio · Est. 2025',
    heroTitle: 'ExePaginasWeb — Arquitectura Web que Arranca Liviana y Escala Sin Reescribir',
    heroSubtitle:
      'Acompañamos la realidad de tu PyME o emprendimiento: arrancás profesional con infraestructura en costo fijo $0/mes y escalás sobre el mismo código cuando crecen tus ventas. Trato directo, sin agencias ni alquileres.',
    deskOpenBadge: 'Mesa de Ingeniería Activa',
    deskClosedBadge: 'Fuera de Horario · Solo Días Hábiles',
    deskHoursRule: 'Lun a Vie · 08:00 a 18:00 (Hora Argentina · UTC-3)',
    deskClosedNotice:
      'Atención exclusiva en días hábiles (Lun–Vie, 08:00–18:00 ART). Podés dejar tu solicitud en cola prioritaria y te respondemos a primera hora hábil.',
    deskOpenNotice:
      'Mesa técnica en línea ahora. Respuesta directa de Exequiel Echevarría para acompañar tu proyecto.',
    btnVerifyStatus: 'Verificar estado',
    btnVerifying: 'Verificando...',
    btnRequestPrefix: 'Solicitar',
    btnReserveSlot: 'Dejar en cola prioritaria',
    colRecommended: 'Plan Recomendado',
    colSelected: 'Plan Seleccionado',
    colActiveLabel: 'Columna activa',
    colCompareLabel: 'Comparar en matriz',
    matrixHeaderCol: 'Capacidad / SLA',
    matrixDeliveryRow: 'Entrega & Inversión',
    slaBannerLabel: 'Compromiso de Ingeniería',
    slaCopy: 'Arranque en nube $0/mes · Código 100% tuyo · Escala sin reescribir',
    copyBriefBtn: 'Copiar resumen técnico',
    copyBriefDone: 'Resumen copiado',
    footerPrivacy: 'Privacidad',
    footerTerms: 'Términos',
    footerClassic: 'Versión Classic',
    footerRights: '© 2025 Exequiel Echevarría — ExePaginasWeb. Todos los derechos reservados.',
    rows: {
      sslEdge: 'Infraestructura & SSL',
      seoSchema: 'SEO & Posicionamiento',
      whatsappFunnel: 'Conversión WhatsApp',
      payments: 'Pasarelas de Cobro',
      adminPanel: 'Autogestión / Panel',
      sourceCode: 'Propiedad del Código',
      latency: 'Latencia Edge (AR/LATAM)',
    },
    rowTooltips: {
      sslEdge:
        'Despliegue Edge en nube Free-First ($0/mes inicial) con SSL TLS 1.3 automático y protección CDN.',
      seoSchema:
        'HTML semántico, metadatos OpenGraph, sitemap y datos estructurados Schema.org JSON-LD.',
      whatsappFunnel:
        'Embudo directo sin fricción pensado para cerrar ventas y reservas rápidas desde celulares.',
      payments:
        'Mercado Pago, transferencias, PayPal o Stripe vía webhooks (<1s). Pagás comisión solo cuando vendés.',
      adminPanel:
        'Panel autogestionable sobre PostgreSQL real para operar solo en el día a día, sin depender de terceros.',
      sourceCode:
        'Repositorio Git 100% a tu nombre, portable a nube Edge o servidor Linux propio sin ataduras.',
      latency: 'Tiempo de respuesta (TTFB) promedio medido en nodos de Argentina y Sudamérica.',
    },
    plans: {
      'landing-express': {
        name: 'Landing Express',
        tagline:
          'Emprendimientos y profesionales que quieren validar y vender rápido sin gastos fijos.',
        deliveryTime: '72 hs hábiles',
        availability: 'Cupo habilitado',
        highlights: [
          'Nube Edge costo fijo $0/mes · Carga < 1s',
          'Dominio propio + SSL + Google Maps / SEO base',
          'WhatsApp directo listo para convertir desde el día uno',
        ],
      },
      'tienda-turnos': {
        name: 'Catálogo / Turnos',
        tagline:
          'PyMEs listas para cobrar online, autogestionar pedidos o reservas y escalar sin migrar.',
        deliveryTime: '7 días hábiles',
        availability: '2 cupos esta semana',
        highlights: [
          'Catálogo, reservas o entradas QR en tiempo real',
          'Mercado Pago, transferencia y WhatsApp (0% comisión nuestra)',
          'Panel autogestionable sobre PostgreSQL listo para crecer',
        ],
      },
      'saas-medida': {
        name: 'Sistema SaaS',
        tagline:
          'Operaciones en expansión que necesitan software propio, auditable y sin límites de plataforma.',
        deliveryTime: 'Sprints a medida',
        availability: 'Evaluación previa',
        highlights: [
          'Base limpia (TypeScript / React + PostgreSQL) que escala sin reescrituras',
          'Roles de equipo (RBAC), auditoría e integraciones a medida',
          'Portable a nube Edge o servidor Linux propio · 100% tuyo',
        ],
      },
      'automatizacion-ia': {
        name: 'Automatización IA',
        tagline: 'Bots de atención 24/7 y pipelines que eliminan horas manuales.',
        deliveryTime: '5 días hábiles',
        availability: 'Cupo habilitado',
        highlights: [
          'Asistente IA conectado a tu catálogo o WhatsApp',
          'Clasificación automática de leads y reportes',
          'Monitoreo con logs estructurados',
        ],
      },
      'linux-pos': {
        name: 'Linux POS & PCs',
        tagline:
          'Terminales de cobro blindadas (4.5s boot) y rescate de PCs lentas con $0 en licencias.',
        deliveryTime: '48 hs hábiles',
        availability: 'Demo en vivo',
        highlights: [
          'Terminales POS modo quiosco (480 MB RAM · 4.5s arranque)',
          'Rescate de flotas de PCs lentas con $0 en licencias',
          'Servidor local PostgreSQL Offline-First (vende sin internet)',
        ],
      },
    },
  },
  en: {
    brandSuffix: 'Cloud Utility',
    switchVersion: 'Switch version',
    ctaActivate: 'Activate Service',
    ctaShort: 'Contact',
    linuxBadge: 'TRY IT! · $0 Licensing',
    linuxExploreBtn: 'Explore Linux POS Terminals (/linux)',
    architectBadge: 'Exequiel Echevarría · Software & Web Architect · 100% Owned Code · Est. 2025',
    heroTitle: 'ExePaginasWeb — Web Architecture That Starts Lean & Scales Without Rewrites',
    heroSubtitle:
      'Built for real SMBs and founders: launch with $0/mo fixed cloud infrastructure and scale on the exact same codebase as revenue grows. Direct work with the architect—zero middlemen or rented templates.',
    deskOpenBadge: 'Engineering Desk Online',
    deskClosedBadge: 'After Hours · Business Days Only',
    deskHoursRule: 'Mon–Fri · 08:00–18:00 (Argentina Time · UTC-3)',
    deskClosedNotice:
      'Engineering intake operates strictly on business days (Mon–Fri, 08:00–18:00 ART). Queue your request now for first-hour priority review.',
    deskOpenNotice:
      'Engineering desk is live now. Direct technical guidance from Exequiel Echevarría.',
    btnVerifyStatus: 'Verify status',
    btnVerifying: 'Verifying...',
    btnRequestPrefix: 'Request',
    btnReserveSlot: 'Queue Priority Slot',
    colRecommended: 'Recommended Plan',
    colSelected: 'Selected Plan',
    colActiveLabel: 'Active column',
    colCompareLabel: 'Compare in matrix',
    matrixHeaderCol: 'Capability / SLA',
    matrixDeliveryRow: 'Delivery & Investment',
    slaBannerLabel: 'Engineering Commitment',
    slaCopy: '$0/mo Free-First Cloud Start · 100% Owned Code · Zero-Rewrite Scaling',
    copyBriefBtn: 'Copy technical brief',
    copyBriefDone: 'Brief copied',
    footerPrivacy: 'Privacy',
    footerTerms: 'Terms',
    footerClassic: 'Classic Version',
    footerRights: '© 2025 Exequiel Echevarría — ExePaginasWeb. All rights reserved.',
    rows: {
      sslEdge: 'Infrastructure & SSL',
      seoSchema: 'SEO & Structured Data',
      whatsappFunnel: 'WhatsApp Conversion',
      payments: 'Payment Gateways',
      adminPanel: 'Admin / Self-Service',
      sourceCode: 'Code Ownership',
      latency: 'Edge Latency (LATAM)',
    },
    rowTooltips: {
      sslEdge:
        'Free-First Edge cloud deployment ($0/mo fixed start) with automatic TLS 1.3 SSL & CDN.',
      seoSchema: 'Semantic HTML, OpenGraph metadata, sitemap, and Schema.org JSON-LD.',
      whatsappFunnel: 'Zero-friction direct conversion flow engineered for mobile buyers.',
      payments:
        'Mercado Pago, bank transfer, PayPal, or Stripe via webhooks (<1s). Zero extra fees.',
      adminPanel: 'Self-service dashboard backed by real PostgreSQL—operate daily without lock-in.',
      sourceCode: '100% owned repository, portable to Edge cloud or your own Linux server.',
      latency: 'Average Edge TTFB measured across South America / LATAM POPs.',
    },
    plans: {
      'landing-express': {
        name: 'Landing Express',
        tagline: 'Founders & local businesses validating fast with $0/mo fixed server costs.',
        deliveryTime: '72 business hrs',
        availability: 'Slot open',
        highlights: [
          '$0/mo Free-First Edge cloud · Sub-second load',
          'Custom domain + SSL + Google Maps / base SEO',
          '1-click WhatsApp funnel ready to convert from day one',
        ],
      },
      'tienda-turnos': {
        name: 'Catalog / Bookings',
        tagline:
          'SMBs ready to collect payments online, self-manage operations, and scale smoothly.',
        deliveryTime: '7 business days',
        availability: '2 slots this week',
        highlights: [
          'Real-time catalog, bookings, or QR access control',
          'Mercado Pago, transfers, PayPal or Stripe (0% platform fee)',
          'Self-service PostgreSQL dashboard ready to grow',
        ],
      },
      'saas-medida': {
        name: 'Custom SaaS',
        tagline: 'Growing teams needing owned full-stack software with zero platform ceiling.',
        deliveryTime: 'Custom sprints',
        availability: 'By scoping call',
        highlights: [
          'Clean TypeScript / React + PostgreSQL base—scales without rewrites',
          'Role-Based Access Control (RBAC), audit logs & custom integrations',
          'Portable to Edge cloud or Linux VPS · 100% yours',
        ],
      },
      'automatizacion-ia': {
        name: 'AI Automation',
        tagline: '24/7 AI assistants and batch pipelines that cut manual overhead.',
        deliveryTime: '5 business days',
        availability: 'Slot open',
        highlights: [
          'AI assistant wired to your catalog or WhatsApp',
          'Automated lead scoring and reporting',
          'Structured telemetry and error boundaries',
        ],
      },
      'linux-pos': {
        name: 'Linux POS & Fleet',
        tagline: 'Hardened kiosk POS terminals (4.5s boot) & PC fleet rescue with $0 license cost.',
        deliveryTime: '48 business hrs',
        availability: 'Live demo ready',
        highlights: [
          'Kiosk-mode POS terminals (480 MB RAM · 4.5s boot)',
          'Revive slow PC fleets with $0 OS licensing fees',
          'Local PostgreSQL Offline-First node (works without internet)',
        ],
      },
    },
  },
  'pt-BR': {
    brandSuffix: 'Cloud Utility',
    switchVersion: 'Trocar versão',
    ctaActivate: 'Ativar Serviço',
    ctaShort: 'Contato',
    linuxBadge: 'TESTE AGORA · $0 Licenças',
    linuxExploreBtn: 'Explorar Terminais Linux POS (/linux)',
    architectBadge:
      'Exequiel Echevarría · Software & Web Architect · 100% Código Próprio · Est. 2025',
    heroTitle: 'ExePaginasWeb — Arquitetura Web Leve para Começar e Escalar Sem Reescrever',
    heroSubtitle:
      'Pensado para PMEs e empreendedores: comece profissional com nuvem de custo fixo $0/mês e escale na mesma base conforme suas vendas crescem. Contato direto, sem agências nem aluguéis.',
    deskOpenBadge: 'Mesa de Engenharia Ativa',
    deskClosedBadge: 'Fora do Horário · Apenas Dias Úteis',
    deskHoursRule: 'Seg a Sex · 08:00 às 18:00 (Horário ART/BRT · UTC-3)',
    deskClosedNotice:
      'Atendimento exclusivo em dias úteis (Seg–Sex, 08:00–18:00). Deixe sua solicitação na fila prioritária para retorno no próximo dia útil.',
    deskOpenNotice:
      'Mesa técnica online agora. Acompanhamento direto de Exequiel Echevarría para o seu projeto.',
    btnVerifyStatus: 'Verificar status',
    btnVerifying: 'Verificando...',
    btnRequestPrefix: 'Solicitar',
    btnReserveSlot: 'Entrar na fila prioritária',
    colRecommended: 'Plano Recomendado',
    colSelected: 'Plano Selecionado',
    colActiveLabel: 'Coluna ativa',
    colCompareLabel: 'Comparar na matriz',
    matrixHeaderCol: 'Capacidade / SLA',
    matrixDeliveryRow: 'Entrega & Investimento',
    slaBannerLabel: 'Compromisso de Engenharia',
    slaCopy: 'Início em nuvem $0/mês · Código 100% seu · Escala sem reescrever',
    copyBriefBtn: 'Copiar resumo técnico',
    copyBriefDone: 'Resumo copiado',
    footerPrivacy: 'Privacidade',
    footerTerms: 'Termos',
    footerClassic: 'Versão Classic',
    footerRights: '© 2025 Exequiel Echevarría — ExePaginasWeb. Todos os direitos reservados.',
    rows: {
      sslEdge: 'Infraestrutura & SSL',
      seoSchema: 'SEO & Schema.org',
      whatsappFunnel: 'Conversão WhatsApp',
      payments: 'Meios de Pagamento',
      adminPanel: 'Painel Administrativo',
      sourceCode: 'Propriedade do Código',
      latency: 'Latência Edge (LATAM)',
    },
    rowTooltips: {
      sslEdge: 'Deploy Edge com certificados SSL TLS 1.3 automáticos e proteção CDN.',
      seoSchema: 'HTML semântico, metadados OpenGraph, sitemap e Schema.org JSON-LD.',
      whatsappFunnel: 'Fluxo direto sem atrito focado em conversão rápida no celular.',
      payments: 'Integração nativa Mercado Pago, PayPal ou Stripe via webhooks (<1s).',
      adminPanel: 'Painel próprio com banco PostgreSQL real e zero lock-in.',
      sourceCode: 'Repositório Git 100% seu (TypeScript / React / Next.js ou Java Spring Boot).',
      latency: 'Tempo médio de resposta (TTFB) medido na América do Sul / LATAM.',
    },
    plans: {
      'landing-express': {
        name: 'Landing Express',
        tagline: 'Empreendedores e PMEs que querem validar e vender rápido sem custo fixo.',
        deliveryTime: '72h úteis',
        availability: 'Vaga aberta',
        highlights: [
          'Nuvem Edge custo fixo $0/mês · Carga < 1s',
          'Domínio próprio + SSL + Google Maps / SEO base',
          'WhatsApp direto pronto para converter desde o dia um',
        ],
      },
      'tienda-turnos': {
        name: 'Catálogo / Agenda',
        tagline: 'PMEs prontas para cobrar online, gerir sozinhas e escalar sem migrar.',
        deliveryTime: '7 dias úteis',
        availability: '2 vagas na semana',
        highlights: [
          'Catálogo, agenda ou ingressos QR em tempo real',
          'Mercado Pago, Pix/transferência, PayPal ou Stripe (0% taxa nossa)',
          'Painel autogerenciável com PostgreSQL pronto para crescer',
        ],
      },
      'saas-medida': {
        name: 'Sistema SaaS',
        tagline: 'Operações em expansão que precisam de software próprio sem teto de plataforma.',
        deliveryTime: 'Sprints sob medida',
        availability: 'Sob avaliação',
        highlights: [
          'Base limpa (TypeScript / React + PostgreSQL) que escala sem reescrever',
          'Controle de acesso (RBAC), auditoria e integrações sob medida',
          'Portável para nuvem Edge ou servidor Linux próprio · 100% seu',
        ],
      },
      'automatizacion-ia': {
        name: 'Automação IA',
        tagline: 'Assistentes 24/7 e pipelines que eliminam tarefas manuais.',
        deliveryTime: '5 dias úteis',
        availability: 'Vaga aberta',
        highlights: [
          'Assistente IA integrado ao catálogo ou WhatsApp',
          'Classificação automática de leads e relatórios',
          'Monitoramento com logs estruturados',
        ],
      },
      'linux-pos': {
        name: 'Linux POS & PCs',
        tagline:
          'Terminais PDV blindados (boot em 4.5s) e resgate de PCs lentos com $0 em licenças.',
        deliveryTime: '48h úteis',
        availability: 'Demo ao vivo',
        highlights: [
          'Terminais PDV modo quiosque (480 MB RAM · boot 4.5s)',
          'Resgate de frotas de PCs lentos com $0 em licenças',
          'Servidor local PostgreSQL Offline-First (opera sem internet)',
        ],
      },
    },
  },
  de: {
    brandSuffix: 'Cloud Utility',
    switchVersion: 'Version wechseln',
    ctaActivate: 'Service aktivieren',
    ctaShort: 'Kontakt',
    linuxBadge: 'JETZT TESTEN · 0 $ Lizenzen',
    linuxExploreBtn: 'Linux POS-Terminals entdecken (/linux)',
    architectBadge:
      'Exequiel Echevarría · Software & Web Architect · 100 % Eigener Code · Est. 2025',
    heroTitle: 'ExePaginasWeb — Schlanke Web-Architektur, die ohne Neuschreibung skaliert',
    heroSubtitle:
      'Für KMU und Gründer gebaut: Starten Sie professionell mit $0/Monat Cloud-Fixkosten und skalieren Sie auf derselben Codebasis mit steigendem Umsatz. Direkt vom Architekten, ohne Agenturen.',
    deskOpenBadge: 'Engineering Desk Aktiv',
    deskClosedBadge: 'Außerhalb der Geschäftszeiten · Nur Werktags',
    deskHoursRule: 'Mo–Fr · 08:00–18:00 (Argentinien · UTC-3)',
    deskClosedNotice:
      'Projektannahme ausschließlich werktags (Mo–Fr, 08:00–18:00 ART). Reservieren Sie jetzt einen Prioritäts-Slot.',
    deskOpenNotice: 'Engineering Desk ist live. Direkte Begleitung von Exequiel Echevarría.',
    btnVerifyStatus: 'Status prüfen',
    btnVerifying: 'Prüfe...',
    btnRequestPrefix: 'Anfragen:',
    btnReserveSlot: 'Prioritäts-Slot sichern',
    colRecommended: 'Empfohlen',
    colSelected: 'Ausgewählt',
    colActiveLabel: 'Aktive Spalte',
    colCompareLabel: 'Vergleichen',
    matrixHeaderCol: 'Leistung / SLA',
    matrixDeliveryRow: 'Lieferzeit & Preis',
    slaBannerLabel: 'Engineering-Garantie',
    slaCopy: '$0/Monat Cloud-Start · 100 % Code-Eigentum · Skalierung ohne Neuschreibung',
    copyBriefBtn: 'Briefing kopieren',
    copyBriefDone: 'Kopiert',
    footerPrivacy: 'Datenschutz',
    footerTerms: 'AGB',
    footerClassic: 'Classic-Version',
    footerRights: '© 2025 Exequiel Echevarría — ExePaginasWeb. Alle Rechte vorbehalten.',
    rows: {
      sslEdge: 'Infrastruktur & SSL',
      seoSchema: 'SEO & Schema.org',
      whatsappFunnel: 'WhatsApp-Funnel',
      payments: 'Zahlungsgateways',
      adminPanel: 'Admin-Panel',
      sourceCode: 'Code-Eigentum',
      latency: 'Edge-Latenz',
    },
    rowTooltips: {
      sslEdge: 'Edge-Deployment mit automatischen TLS 1.3 SSL-Zertifikaten und CDN-Schutz.',
      seoSchema: 'Semantisches HTML, OpenGraph-Metadaten, Sitemap und Schema.org JSON-LD.',
      whatsappFunnel: 'Direkter Konversionsfluss ohne Reibung für mobile Endgeräte.',
      payments: 'Native Integration von Mercado Pago, PayPal oder Stripe per Webhook (<1s).',
      adminPanel: 'Eigenständiges Dashboard mit PostgreSQL ohne Vendor-Lock-in.',
      sourceCode:
        '100 % eigenes Git-Repository (TypeScript / React / Next.js oder Java Spring Boot).',
      latency: 'Durchschnittliche Edge-TTFB über Südamerika / LATAM-Knoten.',
    },
    plans: {
      'landing-express': {
        name: 'Landing Express',
        tagline: 'Gründer & KMU: schnell validieren und verkaufen mit $0/Monat Cloud-Fixkosten.',
        deliveryTime: '72 Werkstd.',
        availability: 'Verfügbar',
        highlights: [
          '$0/Monat Free-First Edge Cloud · Ladezeit < 1s',
          'Eigene Domain + SSL + Basis-SEO',
          '1-Klick WhatsApp-Funnel ab Tag eins',
        ],
      },
      'tienda-turnos': {
        name: 'Katalog / Buchung',
        tagline: 'Online-Zahlungen, eigenständige Verwaltung und Skalierung ohne Neuschreibung.',
        deliveryTime: '7 Werktage',
        availability: '2 Slots frei',
        highlights: [
          'Echtzeit-Katalog, Buchungen oder QR-Tickets',
          'Mercado Pago, PayPal oder Stripe (0 % Plattformgebühr)',
          'Eigenes PostgreSQL-Admin-Panel bereit für Wachstum',
        ],
      },
      'saas-medida': {
        name: 'Custom SaaS',
        tagline: 'Wachsende Teams mit eigener, portabler Software ohne Plattformgrenzen.',
        deliveryTime: 'Sprints',
        availability: 'Nach Prüfung',
        highlights: [
          'Saubere TypeScript/React + PostgreSQL-Basis ohne Neuschreibung',
          'RBAC, Audit-Logs & maßgeschneiderte Integrationen',
          'Portabel für Edge Cloud oder eigenen Linux-Server',
        ],
      },
      'automatizacion-ia': {
        name: 'KI-Automation',
        tagline: '24/7 KI-Assistenten und automatisierte Workflows.',
        deliveryTime: '5 Werktage',
        availability: 'Verfügbar',
        highlights: [
          'KI-Bot für Katalog & WhatsApp',
          'Automatische Lead-Filterung',
          'Strukturierte Logs',
        ],
      },
      'linux-pos': {
        name: 'Linux POS & PCs',
        tagline: 'Kiosk-POS-Terminals (4,5s Boot) & PC-Rettung mit 0 $ Lizenzkosten.',
        deliveryTime: '48 Werkstd.',
        availability: 'Live-Demo',
        highlights: [
          'Kiosk-POS-Terminals (480 MB RAM · 4,5s Start)',
          'PC-Flottenrettung ohne Lizenzgebühren',
          'Lokaler PostgreSQL Offline-First-Server',
        ],
      },
    },
  },
  fr: {
    brandSuffix: 'Cloud Utility',
    switchVersion: 'Changer de version',
    ctaActivate: 'Activer le service',
    ctaShort: 'Contact',
    linuxBadge: 'À ESSAYER · 0 $ Licence',
    linuxExploreBtn: 'Explorer les terminaux Linux POS (/linux)',
    architectBadge:
      'Exequiel Echevarría · Software & Web Architect · 100 % Code Propriétaire · Est. 2025',
    heroTitle: 'ExePaginasWeb — Architecture Web Légère qui Évolue Sans Réécriture',
    heroSubtitle:
      'Pensé pour les PME et fondateurs : démarrez avec un cloud à 0 $/mois fixe et évoluez sur la même base quand vos ventes accélèrent. Échange direct, sans agence ni modèles loués.',
    deskOpenBadge: 'Bureau d’Ingénierie Actif',
    deskClosedBadge: 'Hors Horaires · Jours Ouvrés Uniquement',
    deskHoursRule: 'Lun–Ven · 08:00–18:00 (Heure Argentine · UTC-3)',
    deskClosedNotice:
      'Prise en charge uniquement les jours ouvrés (Lun–Ven, 08:00–18:00 ART). Placez votre demande en file prioritaire.',
    deskOpenNotice: 'Bureau technique en ligne. Accompagnement direct d’Exequiel Echevarría.',
    btnVerifyStatus: 'Vérifier le statut',
    btnVerifying: 'Vérification...',
    btnRequestPrefix: 'Demander',
    btnReserveSlot: 'Réserver un créneau',
    colRecommended: 'Recommandé',
    colSelected: 'Sélectionné',
    colActiveLabel: 'Colonne active',
    colCompareLabel: 'Comparer',
    matrixHeaderCol: 'Capacité / SLA',
    matrixDeliveryRow: 'Délai & Tarif',
    slaBannerLabel: 'Engagement Ingénierie',
    slaCopy: 'Cloud 0 $/mois au départ · Code 100 % à vous · Évolution sans réécriture',
    copyBriefBtn: 'Copier le résumé',
    copyBriefDone: 'Copié',
    footerPrivacy: 'Confidentialité',
    footerTerms: 'Conditions',
    footerClassic: 'Version Classic',
    footerRights: '© 2025 Exequiel Echevarría — ExePaginasWeb. Tous droits réservés.',
    rows: {
      sslEdge: 'Infrastructure & SSL',
      seoSchema: 'SEO & Schema.org',
      whatsappFunnel: 'Tunnel WhatsApp',
      payments: 'Paiements en ligne',
      adminPanel: 'Panneau Admin',
      sourceCode: 'Propriété du Code',
      latency: 'Latence Edge',
    },
    rowTooltips: {
      sslEdge: 'Déploiement Edge avec certificats SSL TLS 1.3 automatiques et CDN.',
      seoSchema: 'HTML sémantique, métadonnées OpenGraph, sitemap et Schema.org JSON-LD.',
      whatsappFunnel: 'Flux de conversion direct sans friction pour les utilisateurs mobiles.',
      payments: 'Intégration native Mercado Pago, PayPal ou Stripe via webhooks (<1s).',
      adminPanel: 'Tableau de bord autonome sous PostgreSQL sans verrouillage fournisseur.',
      sourceCode: 'Dépôt Git 100 % à votre nom (TypeScript / React / Next.js ou Java Spring Boot).',
      latency: 'Latence Edge moyenne (TTFB) mesurée sur les nœuds Amérique du Sud / LATAM.',
    },
    plans: {
      'landing-express': {
        name: 'Landing Express',
        tagline: 'PME et fondateurs : valider vite avec 0 $/mois fixe en cloud.',
        deliveryTime: '72h ouvrées',
        availability: 'Disponible',
        highlights: [
          'Cloud Edge 0 $/mois au départ · Chargement < 1s',
          'Domaine + SSL + SEO de base',
          'Bouton WhatsApp prêt dès le premier jour',
        ],
      },
      'tienda-turnos': {
        name: 'Catalogue / RDV',
        tagline: 'Encaisser en ligne, gérer en autonomie et évoluer sans migrer.',
        deliveryTime: '7 jours ouvrés',
        availability: '2 places / sem.',
        highlights: [
          'Catalogue, agenda ou billets QR temps réel',
          'Stripe / PayPal / MP (0 % commission de notre part)',
          'Tableau PostgreSQL autonome prêt à grandir',
        ],
      },
      'saas-medida': {
        name: 'Système SaaS',
        tagline: 'Logiciel propriétaire évolutif sans plafond ni dépendance.',
        deliveryTime: 'Sprints dédiés',
        availability: 'Sur étude',
        highlights: [
          'Base TypeScript / React + PostgreSQL sans réécriture',
          'Rôles RBAC, audit et intégrations sur mesure',
          'Portable sur Edge Cloud ou serveur Linux dédié',
        ],
      },
      'automatizacion-ia': {
        name: 'Automatisation IA',
        tagline: 'Assistants 24/7 et pipelines automatisés.',
        deliveryTime: '5 jours ouvrés',
        availability: 'Disponible',
        highlights: ['Assistant IA WhatsApp', 'Qualification auto des leads', 'Logs structurés'],
      },
      'linux-pos': {
        name: 'Linux POS & PCs',
        tagline: 'Terminaux de caisse kiosque (boot 4,5s) et sauvetage de PC avec 0 $ de licence.',
        deliveryTime: '48h ouvrées',
        availability: 'Démo en direct',
        highlights: [
          'Terminaux POS mode kiosque (480 Mo RAM · boot 4,5s)',
          'Flotte PC accélérée avec 0 $ de licences',
          'Serveur local PostgreSQL Offline-First',
        ],
      },
    },
  },
  ar: {
    brandSuffix: 'Cloud Utility',
    switchVersion: 'تغيير النسخة',
    ctaActivate: 'تفعيل الخدمة',
    ctaShort: 'تواصل',
    linuxBadge: 'جرّبه الآن · 0$ تراخيص',
    linuxExploreBtn: 'استكشاف أنظمة Linux POS (/linux)',
    architectBadge: 'Exequiel Echevarría · Software & Web Architect · كود مملوك 100% · تأسست 2025',
    heroTitle: 'ExePaginasWeb — بنية ويب تبدأ بتكلفة ثابتة $0 وتتوسع دون إعادة بناء',
    heroSubtitle:
      'مصممة لواقع المشاريع والشركات الصغيرة: ابدأ باحترافية على سحابة بتكلفة ثابتة $0 شهرياً وتوسّع على نفس الكود عندما تنمو مبيعاتك. تواصل مباشر دون وسطاء أو قوالب مؤجرة.',
    deskOpenBadge: 'مكتب الهندسة متصل الآن',
    deskClosedBadge: 'خارج أوقات العمل · أيام العمل فقط',
    deskHoursRule: 'الإثنين–الجمعة · 08:00–18:00 (توقيت الأرجنتين UTC-3)',
    deskClosedNotice:
      'الاستقبال متاح حصرياً في أيام العمل (الإثنين–الجمعة، 08:00–18:00 ART). يمكنك حجز دورك في قائمة الأولوية.',
    deskOpenNotice: 'فريق الهندسة متاح الآن. مرافقة تقنية مباشرة من Exequiel Echevarría.',
    btnVerifyStatus: 'فحص الحالة',
    btnVerifying: 'جارٍ الفحص...',
    btnRequestPrefix: 'طلب',
    btnReserveSlot: 'حجز أولوية',
    colRecommended: 'الخطة الموصى بها',
    colSelected: 'الخطة المختارة',
    colActiveLabel: 'العمود النشط',
    colCompareLabel: 'مقارنة',
    matrixHeaderCol: 'القدرة / SLA',
    matrixDeliveryRow: 'التسليم والسعر',
    slaBannerLabel: 'التزام هندسي',
    slaCopy: 'انطلاقة سحابية $0/شهر · ملكية كاملة للكود · توسع دون إعادة كتابة',
    copyBriefBtn: 'نسخ الملخص التقني',
    copyBriefDone: 'تم النسخ',
    footerPrivacy: 'الخصوصية',
    footerTerms: 'الشروط',
    footerClassic: 'النسخة الكلاسيكية',
    footerRights: '© 2025 Exequiel Echevarría — ExePaginasWeb. جميع الحقوق محفوظة.',
    rows: {
      sslEdge: 'البنية التحتية و SSL',
      seoSchema: 'تحسين محركات البحث',
      whatsappFunnel: 'تحويل واتساب',
      payments: 'بوابات الدفع',
      adminPanel: 'لوحة التحكم',
      sourceCode: 'ملكية الكود',
      latency: 'زمن الاستجابة',
    },
    rowTooltips: {
      sslEdge: 'نشر سحابي مع شهادات TLS 1.3 SSL تلقائية وشبكة CDN.',
      seoSchema: 'بنية HTML دلالية، بيانات OpenGraph، خريطة موقع و Schema.org JSON-LD.',
      whatsappFunnel: 'مسار تحويل مباشر وسريع مصمم لمستخدمي الهواتف.',
      payments: 'ربط مباشر مع Mercado Pago أو PayPal أو Stripe عبر Webhooks (<1 ثانية).',
      adminPanel: 'لوحة تحكم ذاتية مدعومة بقاعدة بيانات PostgreSQL بدون قيود.',
      sourceCode: 'مستودع كود مملوك لك 100% (TypeScript / React / Next.js أو Java Spring Boot).',
      latency: 'متوسط زمن الاستجابة السحابي عبر خوادم أمريكا الجنوبية.',
    },
    plans: {
      'landing-express': {
        name: 'صفحة هبوط سريعة',
        tagline: 'انطلاقة سريعة بتكلفة سحابة ثابتة $0/شهر للشركات ورواد الأعمال.',
        deliveryTime: '72 ساعة عمل',
        availability: 'متاح اليوم',
        highlights: [
          'سحابة Edge بتكلفة ثابتة $0/شهر · تحميل < ثانية',
          'نطاق + SSL + SEO أساسي',
          'زر واتساب مباشر جاهز من اليوم الأول',
        ],
      },
      'tienda-turnos': {
        name: 'كتالوج / حجوزات',
        tagline: 'مدفوعات إلكترونية وإدارة ذاتية تتوسع معك دون إعادة بناء.',
        deliveryTime: '7 أيام عمل',
        availability: 'مقعدان هذا الأسبوع',
        highlights: [
          'كتالوج أو حجوزات أو تذاكر QR فورية',
          'Mercado Pago / PayPal / Stripe (0% عمولة إضافية)',
          'لوحة تحكم PostgreSQL جاهزة للنمو',
        ],
      },
      'saas-medida': {
        name: 'نظام SaaS مخصص',
        tagline: 'برمجيات مملوكة بالكامل تتوسع بلا قيود ولا إعادة كتابة.',
        deliveryTime: 'حسب النطاق',
        availability: 'بعد التقييم',
        highlights: [
          'قاعدة TypeScript / React + PostgreSQL قابلة للتوسع',
          'صلاحيات RBAC وسجل تدقيق وتكاملات مخصصة',
          'قابل للنقل إلى السحابة أو خادم Linux خاص بك',
        ],
      },
      'automatizacion-ia': {
        name: 'أتمتة بالذكاء الاصطناعي',
        tagline: 'مساعدون آليون 24/7 لتقليل العمل اليدوي.',
        deliveryTime: '5 أيام عمل',
        availability: 'متاح',
        highlights: ['بوت ذكي لواتساب', 'فرز تلقائي للعملاء', 'سجلات مراقبة'],
      },
      'linux-pos': {
        name: 'أنظمة Linux POS',
        tagline: 'نقاط بيع محصنة (إقلاع 4.5 ثانية) وإنقاذ أجهزة الكمبيوتر بتكلفة تراخيص 0$.',
        deliveryTime: '48 ساعة عمل',
        availability: 'عرض مباشر',
        highlights: [
          'نقاط بيع بوضع الكشك (480MB RAM · إقلاع 4.5 ثانية)',
          'إحياء الأجهزة البطيئة بدون رسوم تراخيص',
          'خادم محلي PostgreSQL يعمل بدون إنترنت',
        ],
      },
    },
  },
  'zh-CN': {
    brandSuffix: 'Cloud Utility',
    switchVersion: '切换版本',
    ctaActivate: '立即启动服务',
    ctaShort: '联系我们',
    linuxBadge: '强烈推荐 · $0 授权费',
    linuxExploreBtn: '探索 Linux POS 终端架构 (/linux)',
    architectBadge: 'Exequiel Echevarría · Software & Web Architect · 100% 自主源码 · 创立于 2025',
    heroTitle: 'ExePaginasWeb — $0 固定月费起航，随业务平滑扩展的 Web 架构',
    heroSubtitle:
      '专为中小企业与创业者打造：以 $0 固定月费云端专业上线，营收增长时在同一套代码上直接扩展，无需推倒重写。架构师直接陪伴，零中介与模板束缚。',
    deskOpenBadge: '工程团队在线',
    deskClosedBadge: '非工作时间 · 仅限工作日',
    deskHoursRule: '周一至周五 · 08:00–18:00（阿根廷时间 UTC-3）',
    deskClosedNotice:
      '工程受理仅限工作日（周一至周五 08:00–18:00 ART）。您可立即提交优先排队，我们将在下个工作日第一时间回复。',
    deskOpenNotice: '工程团队当前在线，由 Exequiel Echevarría 直接提供技术陪伴。',
    btnVerifyStatus: '检测状态',
    btnVerifying: '检测中...',
    btnRequestPrefix: '申请',
    btnReserveSlot: '加入优先队列',
    colRecommended: '推荐方案',
    colSelected: '已选方案',
    colActiveLabel: '当前选中',
    colCompareLabel: '对比矩阵',
    matrixHeaderCol: '能力 / SLA',
    matrixDeliveryRow: '交付与费用',
    slaBannerLabel: '工程承诺',
    slaCopy: '$0/月云端轻装起航 · 100% 源码归属 · 零重写平滑扩展',
    copyBriefBtn: '复制技术摘要',
    copyBriefDone: '已复制',
    footerPrivacy: '隐私政策',
    footerTerms: '条款',
    footerClassic: '经典版',
    footerRights: '© 2025 Exequiel Echevarría — ExePaginasWeb. 保留所有权利。',
    rows: {
      sslEdge: '基础设施与 SSL',
      seoSchema: 'SEO 与结构化数据',
      whatsappFunnel: 'WhatsApp 转化',
      payments: '支付网关',
      adminPanel: '后台管理',
      sourceCode: '源码归属',
      latency: '边缘延迟',
    },
    rowTooltips: {
      sslEdge: '边缘节点部署，配备自动 TLS 1.3 SSL 证书与 CDN 加速。',
      seoSchema: '语义化 HTML、OpenGraph 元数据、站点地图与 Schema.org JSON-LD。',
      whatsappFunnel: '专为移动端设计的零摩擦直达转化漏斗。',
      payments: '原生集成 Mercado Pago、PayPal 或 Stripe Webhook（<1 秒响应）。',
      adminPanel: '基于 PostgreSQL 的自主管理后台，零供应商锁定。',
      sourceCode: '100% 归您所有的 Git 仓库（TypeScript / React / Next.js 或 Java Spring Boot）。',
      latency: '南美 / 拉美边缘节点实测平均首字节延迟（TTFB）。',
    },
    plans: {
      'landing-express': {
        name: '极速落地页',
        tagline: '适合中小企业与创业者以 $0/月固定云成本快速验证并获客。',
        deliveryTime: '72 工作小时',
        availability: '今日可接',
        highlights: [
          '$0/月 Free-First 边缘云 · 移动端秒开',
          '专属域名 + SSL + 基础 SEO',
          '一键 WhatsApp 转化，上线即可接单',
        ],
      },
      'tienda-turnos': {
        name: '商品目录 / 预约',
        tagline: '在线收款、自主管理订单或预约，业务增长无需迁移重建。',
        deliveryTime: '7 个工作日',
        availability: '本周余 2 席',
        highlights: [
          '实时目录、预约或 QR 核销系统',
          'Mercado Pago / PayPal / Stripe（0% 平台抽成）',
          'PostgreSQL 自主后台，随时平滑扩展',
        ],
      },
      'saas-medida': {
        name: '定制 SaaS 系统',
        tagline: '面向成长型团队的自主全栈软件，零平台上限。',
        deliveryTime: '按阶段交付',
        availability: '需需求评估',
        highlights: [
          'TypeScript / React + PostgreSQL 架构，扩展无需重写',
          'RBAC 权限、审计日志与定制集成',
          '可自由迁移至边缘云或自有 Linux 服务器',
        ],
      },
      'automatizacion-ia': {
        name: 'AI 自动化',
        tagline: '7×24 智能客服与自动化流水线。',
        deliveryTime: '5 个工作日',
        availability: '可接单',
        highlights: ['WhatsApp AI 助手', '自动线索分级与报表', '结构化日志监控'],
      },
      'linux-pos': {
        name: 'Linux POS 终端',
        tagline: '4.5 秒极速启动收银终端与老旧电脑重生（$0 许可证费）。',
        deliveryTime: '48 工作小时',
        availability: '在线演示',
        highlights: [
          'Kiosk 锁定收银终端（480 MB 内存 · 4.5s 启动）',
          '$0 系统授权费拯救卡顿电脑',
          '本地 PostgreSQL 离线优先服务器（断网可收银）',
        ],
      },
    },
  },
}
