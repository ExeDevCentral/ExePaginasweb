/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Diccionario editorial minimalista en 7 idiomas para el Umbral (/).
 * Capa hoja: sin dependencias hacia components/ ni faces/.
 */
import type { SupportedLang } from '@/core/i18n/languageDetector'

export interface GatewayCopy {
  skipToContent: string
  footerCopyright: string
  headerRole: string
  directContact: string
  languageMenuLabel: string
  autoDetectedTag: string
  heroBefore: string
  heroPill: string
  heroAfter: string
  heroSubtitle: string
  selectorAria: string
  classicTag: string
  classicTitle: string
  classicDesc: string
  classicMeta: string
  classicCta: string
  classicOpening: string
  v2Tag: string
  v2Title: string
  v2Desc: string
  v2Meta: string
  v2Cta: string
  v2Opening: string
  footerKeyboard: string
  phases: {
    trust: string
    security: string
    predictability: string
    stability: string
  }
}

export const GATEWAY_COPY: Record<SupportedLang, GatewayCopy> = {
  es: {
    skipToContent: 'Saltar al contenido principal',
    footerCopyright: '© 2025 Exequiel Echevarria — ExePaginasWeb',
    headerRole: 'Exequiel Echevarría · Arquitectura de Software',
    directContact: 'Contacto directo',
    languageMenuLabel: 'Idioma',
    autoDetectedTag: 'Auto',
    heroBefore: 'Sistemas web',
    heroPill: 'est. 2025',
    heroAfter: 'pensados para crecer con vos.',
    heroSubtitle:
      'Arrancás liviano en nube costo fijo $0 y escalás sobre la misma base cuando tu negocio factura más. Elegí cómo recorrer el estudio hoy.',
    selectorAria: 'Selector de versión del sitio',
    classicTag: '01 — /classic',
    classicTitle: 'Estudio Interactivo',
    classicDesc:
      'Recorrido visual con demos en vivo, casos reales, hoja de ruta de crecimiento sin reescrituras y cotizador interactivo.',
    classicMeta: 'Portafolio · Demos · Costo fijo $0 · Cotizador',
    classicCta: 'Entrar al estudio',
    classicOpening: 'Abriendo...',
    v2Tag: '02 — /v2',
    v2Title: 'Matriz Directa & Precios',
    v2Desc:
      'Hoja técnica clara: comparativa de alcance, arquitectura Free-First lista para escalar, 7 idiomas y brief en un clic.',
    v2Meta: 'Alcance claro · Escala real · 7 idiomas',
    v2Cta: 'Abrir matriz directa',
    v2Opening: 'Abriendo...',
    footerKeyboard: 'Teclado: [1] · [2]',
    phases: {
      trust: 'Confianza',
      security: 'Seguridad',
      predictability: 'Previsibilidad',
      stability: 'Estabilidad',
    },
  },
  en: {
    skipToContent: 'Skip to main content',
    footerCopyright: '© 2025 Exequiel Echevarria — ExePaginasWeb',
    headerRole: 'Exequiel Echevarría · Software Architecture',
    directContact: 'Direct contact',
    languageMenuLabel: 'Language',
    autoDetectedTag: 'Auto',
    heroBefore: 'Web systems',
    heroPill: 'est. 2025',
    heroAfter: 'built to grow with you.',
    heroSubtitle:
      'Launch lean on $0/mo cloud infrastructure and scale on the exact same codebase as revenue grows. Choose how to explore today.',
    selectorAria: 'Site version selector',
    classicTag: '01 — /classic',
    classicTitle: 'Interactive Studio',
    classicDesc:
      'Full visual tour with live demos, real production cases, zero-rewrite scaling roadmap, and interactive quoter.',
    classicMeta: 'Portfolio · Demos · $0 Fixed Cloud · Quoter',
    classicCta: 'Enter studio',
    classicOpening: 'Opening...',
    v2Tag: '02 — /v2',
    v2Title: 'Direct Matrix & Pricing',
    v2Desc:
      'Clean technical sheet: scope comparison matrix, Free-First scalable architecture, 7 languages, and one-click brief export.',
    v2Meta: 'Clear scope · Real scale · 7 languages',
    v2Cta: 'Open direct matrix',
    v2Opening: 'Opening...',
    footerKeyboard: 'Keyboard: [1] · [2]',
    phases: {
      trust: 'Trust',
      security: 'Security',
      predictability: 'Predictability',
      stability: 'Stability',
    },
  },
  'pt-BR': {
    skipToContent: 'Pular para o conteúdo principal',
    footerCopyright: '© 2025 Exequiel Echevarria — ExePaginasWeb',
    headerRole: 'Exequiel Echevarría · Arquitetura de Software',
    directContact: 'Contato direto',
    languageMenuLabel: 'Idioma',
    autoDetectedTag: 'Auto',
    heroBefore: 'Sistemas web',
    heroPill: 'est. 2025',
    heroAfter: 'feitos para crescer com você.',
    heroSubtitle:
      'Comece leve com nuvem de custo fixo $0 e escale na mesma base conforme seu negócio fatura. Escolha como navegar hoje.',
    selectorAria: 'Seletor de versão do site',
    classicTag: '01 — /classic',
    classicTitle: 'Estúdio Interativo',
    classicDesc:
      'Tour visual completo com demos ao vivo, casos reais em produção, roteiro de escala sem reescritas e orçador interativo.',
    classicMeta: 'Portfólio · Demos · Nuvem $0 · Orçador',
    classicCta: 'Entrar no estúdio',
    classicOpening: 'Abrindo...',
    v2Tag: '02 — /v2',
    v2Title: 'Matriz Direta & Preços',
    v2Desc:
      'Folha técnica clara: matriz comparativa de escopo, arquitetura Free-First pronta para escalar, 7 idiomas e brief em um clique.',
    v2Meta: 'Escopo claro · Escala real · 7 idiomas',
    v2Cta: 'Abrir matriz direta',
    v2Opening: 'Abrindo...',
    footerKeyboard: 'Teclado: [1] · [2]',
    phases: {
      trust: 'Confiança',
      security: 'Segurança',
      predictability: 'Previsibilidade',
      stability: 'Estabilidade',
    },
  },
  de: {
    skipToContent: 'Zum Hauptinhalt springen',
    footerCopyright: '© 2025 Exequiel Echevarria — ExePaginasWeb',
    headerRole: 'Exequiel Echevarría · Softwarearchitektur',
    directContact: 'Direktkontakt',
    languageMenuLabel: 'Sprache',
    autoDetectedTag: 'Auto',
    heroBefore: 'Websysteme',
    heroPill: 'est. 2025',
    heroAfter: 'die mit Ihrem Geschäft wachsen.',
    heroSubtitle:
      'Starten Sie schlank mit $0 Fixkosten in der Cloud und skalieren Sie ohne Neuschreibung, sobald der Umsatz wächst.',
    selectorAria: 'Auswahl der Website-Version',
    classicTag: '01 — /classic',
    classicTitle: 'Interaktives Studio',
    classicDesc:
      'Visuelle Tour mit Live-Demos, echten Systemen, Wachstums-Roadmap ohne Neuschreibung und interaktivem Kalkulator.',
    classicMeta: 'Portfolio · Demos · $0 Cloud · Kalkulator',
    classicCta: 'Studio öffnen',
    classicOpening: 'Wird geöffnet...',
    v2Tag: '02 — /v2',
    v2Title: 'Direktmatrix & Preise',
    v2Desc:
      'Klares Datenblatt: Leistungsmatrix, Free-First-Architektur bereit für Skalierung, 7 Sprachen und Ein-Klick-Briefing.',
    v2Meta: 'Klarer Umfang · Echte Skalierung · 7 Sprachen',
    v2Cta: 'Direktmatrix öffnen',
    v2Opening: 'Wird geöffnet...',
    footerKeyboard: 'Tastatur: [1] · [2]',
    phases: {
      trust: 'Vertrauen',
      security: 'Sicherheit',
      predictability: 'Planbarkeit',
      stability: 'Stabilität',
    },
  },
  fr: {
    skipToContent: 'Aller au contenu principal',
    footerCopyright: '© 2025 Exequiel Echevarria — ExePaginasWeb',
    headerRole: 'Exequiel Echevarría · Architecture Logicielle',
    directContact: 'Contact direct',
    languageMenuLabel: 'Langue',
    autoDetectedTag: 'Auto',
    heroBefore: 'Systèmes web',
    heroPill: 'est. 2025',
    heroAfter: 'pensés pour grandir avec vous.',
    heroSubtitle:
      'Démarrez léger avec un cloud à 0 $/mois fixe et évoluez sur la même base sans rien réécrire quand vos ventes augmentent.',
    selectorAria: 'Sélecteur de version du site',
    classicTag: '01 — /classic',
    classicTitle: 'Studio Interactif',
    classicDesc:
      'Parcours visuel avec démos en direct, cas réels en production, feuille de route sans réécriture et devis interactif.',
    classicMeta: 'Portfolio · Démos · Cloud 0 $ · Devis',
    classicCta: 'Entrer dans le studio',
    classicOpening: 'Ouverture...',
    v2Tag: '02 — /v2',
    v2Title: 'Matrice Directe & Tarifs',
    v2Desc:
      'Fiche technique claire : matrice de portée, architecture Free-First évolutive, 7 langues et brief en un clic.',
    v2Meta: 'Portée claire · Évolutivité réelle · 7 langues',
    v2Cta: 'Ouvrir la matrice',
    v2Opening: 'Ouverture...',
    footerKeyboard: 'Clavier : [1] · [2]',
    phases: {
      trust: 'Confiance',
      security: 'Sécurité',
      predictability: 'Prévisibilité',
      stability: 'Stabilité',
    },
  },
  ar: {
    skipToContent: 'انتقل إلى المحتوى الرئيسي',
    footerCopyright: '© 2025 Exequiel Echevarria — ExePaginasWeb',
    headerRole: 'Exequiel Echevarría · هندسة البرمجيات',
    directContact: 'تواصل مباشر',
    languageMenuLabel: 'اللغة',
    autoDetectedTag: 'تلقائي',
    heroBefore: 'أنظمة ويب',
    heroPill: 'تأسس 2025',
    heroAfter: 'مصممة لتنمو مع مشروعك.',
    heroSubtitle:
      'ابدأ بخفة على سحابة بتكلفة ثابتة $0 وتوسّع على نفس النظام دون إعادة كتابة عندما تنمو مبيعاتك.',
    selectorAria: 'محدد نسخة الموقع',
    classicTag: '01 — /classic',
    classicTitle: 'الاستوديو التفاعلي',
    classicDesc:
      'جولة بصرية مع عروض حية، أنظمة فعلية قيد التشغيل، خارطة نمو دون إعادة بناء وحاسبة تسعير تفاعلية.',
    classicMeta: 'الأعمال · العروض · سحابة $0 · التسعير',
    classicCta: 'دخول الاستوديو',
    classicOpening: 'جارٍ الفتح...',
    v2Tag: '02 — /v2',
    v2Title: 'المصفوفة المباشرة والأسعار',
    v2Desc:
      'ورقة تقنية واضحة: مقارنة النطاق، بنية Free-First جاهزة للتوسع، 7 لغات وتصدير موجز بنقرة واحدة.',
    v2Meta: 'نطاق واضح · توسع حقيقي · 7 لغات',
    v2Cta: 'فتح المصفوفة المباشرة',
    v2Opening: 'جارٍ الفتح...',
    footerKeyboard: 'لوحة المفاتيح: [1] · [2]',
    phases: {
      trust: 'الثقة',
      security: 'الأمان',
      predictability: 'الوضوح',
      stability: 'الاستقرار',
    },
  },
  'zh-CN': {
    skipToContent: '跳至主要内容',
    footerCopyright: '© 2025 Exequiel Echevarria — ExePaginasWeb',
    headerRole: 'Exequiel Echevarría · 软件架构',
    directContact: '直接联系',
    languageMenuLabel: '语言',
    autoDetectedTag: '自动',
    heroBefore: 'Web 系统',
    heroPill: 'est. 2025',
    heroAfter: '与您的业务同步成长。',
    heroSubtitle: '以 $0 固定月费云端轻装上线，业务增长时在同一套代码上平滑扩展，无需推倒重来。',
    selectorAria: '网站版本选择',
    classicTag: '01 — /classic',
    classicTitle: '交互式工作室',
    classicDesc: '完整视觉导览：实时演示、真实生产案例、零重写扩展路线图与交互式报价器。',
    classicMeta: '作品集 · 演示 · $0 固定云端 · 报价',
    classicCta: '进入工作室',
    classicOpening: '正在打开...',
    v2Tag: '02 — /v2',
    v2Title: '直接矩阵与定价',
    v2Desc: '清晰技术规格页：服务范围矩阵、Free-First 可扩展架构、7 种语言与一键导出摘要。',
    v2Meta: '范围清晰 · 平滑扩展 · 7 种语言',
    v2Cta: '打开直接矩阵',
    v2Opening: '正在打开...',
    footerKeyboard: '快捷键：[1] · [2]',
    phases: {
      trust: '信任',
      security: '安全',
      predictability: '可预期',
      stability: '稳定',
    },
  },
}
