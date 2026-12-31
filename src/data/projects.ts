/**
 * © 2026 Exequiel Echevarria — ExePaginasWeb
 * Todos los derechos reservados.
 * Prohibida su reproducción total o parcial sin autorización.
 */
export interface Project {
  id: string
  title: string
  category: 'saas' | 'ecommerce' | 'turnos' | 'web'
  categoryLabel: string
  client: string
  description: string
  image: string
  tags: string[]
  metrics: { label: string; value: string }[]
  highlights: string[]
  link?: string | undefined
  status?: 'live' | 'demo' | 'building' | undefined
  statusLabel?: string | undefined
}

// Proyectos reales desplegados en producción
export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'tuprofeonline',
    title: 'TuProfeOnline — Clases en Vivo & Campus Virtual',
    category: 'saas',
    categoryLabel: 'EdTech & Clases en Vivo',
    client: 'TuProfeOnline · EduStream',
    description:
      'Plataforma educativa de clases en vivo con diseño editorial de alto contraste: horario interactivo de 18 sesiones con detección automática de superposiciones, directorio de 10 profesores, catálogo de cursos con seguimiento de progreso, simulación de aulas virtuales estilo Google Meet, flashcards con algoritmo SM-2, planes y carnet digital editable.',
    image: '/portfolio/tuprofeonline.webp',
    tags: ['Vite', 'TypeScript', 'Flashcards SM-2', 'Aulas en Vivo', 'RBAC', 'WCAG AAA'],
    metrics: [
      { label: 'Campus', value: '18 sesiones' },
      { label: 'Estudio', value: 'SM-2 + Live' },
    ],
    highlights: [
      'Horario interactivo con 2 aulas, 4 áreas temáticas y detección automática de choques horarios',
      'Catálogo de cursos y perfiles de 10 docentes con seguimiento deduplicado de progreso',
      'Demo de aula virtual estilo Google Meet: micrófono, cámara, subtítulos, levantar mano y chat en vivo',
      'Sistema de flashcards con algoritmo de repetición espaciada SM-2 (Nueva / Repaso / Dominada)',
      'Control de acceso por rol (Estudiante, Profesor y Admin) con permisos de mínimo privilegio',
      'Carnet digital personalizable en canvas con descarga directa y paleta académica WCAG AA/AAA',
    ],
    link: 'https://tuprofeonline.exedevcentral.workers.dev',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'sevre',
    title: 'SEVRÉ — Casa de Moda Femenina',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce Editorial',
    client: 'SEVRÉ · Casa de Moda Femenina',
    description:
      'Tienda editorial de moda femenina con lookbook interactivo de 3 capítulos, colección de 6 prendas con inclinación 3D y ficha de atelier, Estudio de Look con iluminación cromática en vivo, comparador de luz en seda y asistente inteligente de talla por medidas. Multi-idioma (5), multi-moneda (EUR/GBP/AED), 3 atmósferas de paleta, favoritos y bolsa con promociones.',
    image: '/portfolio/sevre.webp',
    tags: ['React 19', 'Vite', '3D Lookbook', 'FitFinder', 'i18n ×5', 'Editorial UI'],
    metrics: [
      { label: 'Colección', value: '06 piezas 3D' },
      { label: 'Alcance', value: '5 idiomas' },
    ],
    highlights: [
      'Colección viva de 6 prendas con inclinación 3D al hover, reflejo en seda y ficha técnica de atelier',
      'Estudio de Look: combina 3 piezas en abanico 3D con iluminación de sala que cambia según la ocasión',
      'Lookbook de 3 capítulos con comparador deslizable de luz natural y nocturna sobre la seda',
      'Asistente de talla inteligente (FitFinder) por altura, contorno de pecho, cintura y preferencia de caída',
      '3 atmósferas cromáticas conmutables (Noir Cerise, Cobalto & Yeso, Pistacho & Expreso)',
      'Experiencia multilingual en 5 idiomas (ES/EN/FR/IT/AR) con conversión EUR/GBP/AED, favoritos y bolsa persistente',
    ],
    link: 'https://sevre-two.vercel.app/',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'cuarteto-arquus',
    title: 'Cuarteto Arquus — Plataforma Cultural & Boletería QR',
    category: 'turnos',
    categoryLabel: 'Boletería & Entradas QR',
    client: 'Cuarteto Arquus · Posadas, Misiones',
    description:
      'Plataforma integral para ensamble profesional de música de cámara: portada escénica fluida con audio/video, boletería propia sin comisiones de ticketeras (Mercado Pago con webhook firmado, transferencia bancaria y taquilla WhatsApp), entradas digitales QR con firma criptográfica HMAC-SHA256 anti-duplicado, control de puerta con respaldo offline, Modo TV para foyer y panel 100% autogestionable sobre Cloudflare Workers + Supabase en arquitectura Free-First.',
    image: '/portfolio/cuarteto-arquus.webp',
    tags: [
      'Cloudflare Workers',
      'Supabase',
      'QR HMAC-SHA256',
      'Mercado Pago',
      'Offline Gate',
      'Free-First $0/mes',
    ],
    metrics: [
      { label: 'Infra inicial', value: '$0/mes Edge' },
      { label: 'Entradas', value: 'QR HMAC-256' },
    ],
    highlights: [
      'Boletería propia (0% comisión de ticketeras): Mercado Pago, transferencia bancaria y taquilla WhatsApp',
      'Emisión instantánea de entradas QR firmadas con HMAC-SHA256 y validación atómica de uso único',
      'Control de puerta con rol aislado y respaldo offline para operar incluso si cae el Wi-Fi de la sala',
      'Panel 100% autogestionable: conciertos, abonos, promociones, portada, galería, prensa y pases PNG/SVG',
      'Experiencia escénica 60 FPS, Cuaderno de Escucha interactivo, Modo Cine y Modo TV/Foyer con QR directo',
      'Arquitectura Free-First sobre Cloudflare Workers + Supabase PostgreSQL lista para escalar sin reescribir',
    ],
    link: 'https://cuarteto-arquus.exedevcentral.workers.dev/',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'restoai',
    title: 'RESTOia — Suite Gastronómica Inteligente & Motor KOBE',
    category: 'saas',
    categoryLabel: 'SaaS Gastronómico',
    client: 'RESTOia · Gastronomía de Alta Precisión',
    description:
      'Suite gastronómica integral para restaurantes y bistrós: plano de salón interactivo (POS), cocina KDS multi-estación en vivo, inventario FEFO con control de vencimientos, arqueo ciego Z protegido por PIN, facturación electrónica ARCA, ruteo de impresoras térmicas, exportación Excel/Power BI, copiloto IA con RBAC y auditoría criptográfica SHA-256.',
    image: '/portfolio/restoai.webp',
    tags: ['React 19', 'POS & KDS', 'FEFO', 'ARCA / Z', 'Copiloto IA', 'SHA-256'],
    metrics: [
      { label: 'Suite', value: 'POS + KDS' },
      { label: 'Auditoría', value: 'SHA-256' },
    ],
    highlights: [
      'Salón interactivo & POS con estados de mesa en tiempo real y toma rápida de comandas',
      'Cocina KDS multi-estación con links kiosk por pantalla y control de demoras',
      'Inventario FEFO con alertas de vencimiento, stock mínimo y gestión de proveedores',
      'Arqueo ciego Z protegido por PIN, facturación electrónica ARCA y envío por Gmail',
      'Copiloto IA gastronómico con herramientas gobernadas por RBAC (Dueño, Encargado, Mozo, Cocina)',
      'Motor KOBE: aritmética monetaria BigInt (cero floats), ruteo de impresoras térmicas, Excel/Power BI y auditoría SHA-256',
    ],
    link: 'https://kobe-sand.vercel.app/',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'chispa32',
    title: 'Chispa32 — Taller ESP32',
    category: 'web',
    categoryLabel: 'Landing & Web',
    client: 'Chispa32 · Hardware & IoT',
    description:
      'Landing de alta conversión para taller especializado en reparación y reflasheo de placas ESP32. Diseño técnico premium con propuesta de valor clara, servicios y contacto directo.',
    image: '/portfolio/chispa32.webp',
    tags: ['Next.js', 'Tailwind', 'SEO', 'Landing'],
    metrics: [
      { label: 'Stack', value: 'Next.js' },
      { label: 'Tipo', value: 'Landing' },
    ],
    highlights: [
      'Diseño orientado a nicho técnico (ESP32 / IoT)',
      'Sección de servicios y consultas a medida',
      'Despliegue automático en producción Vercel',
      'Optimización de carga y SEO técnico',
    ],
    link: 'https://chispa32.vercel.app',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'gam',
    title: 'Taller Artesanal GAM',
    category: 'web',
    categoryLabel: 'Landing & Web',
    client: 'GAM · Restauración de Máquinas de Escribir',
    description:
      'Web dedicada a la restauración artesanal de máquinas de escribir. Estética vintage-premium que posiciona el oficio, muestra el taller y facilita el contacto para trabajos de restauración.',
    image: '/portfolio/gam.webp',
    tags: ['Vite', 'Tailwind', 'Vintage', 'Landing'],
    metrics: [
      { label: 'Stack', value: 'Vite' },
      { label: 'Tipo', value: 'Landing' },
    ],
    highlights: [
      'Identidad visual artesanal y premium',
      'Refleja el oficio de restauración',
      'Carga ultrarrápida (Vite)',
      'Desplegada en producción',
    ],
    link: 'https://restauracion-maquinas-gam.vercel.app',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },

  {
    id: 'noema',
    title: 'Noema — Investigación de Mercado',
    category: 'web',
    categoryLabel: 'Landing & Web',
    client: 'Noema Consultora · Asunción, Paraguay',
    description:
      'Sitio corporativo ejecutivo para consultora de investigación de mercado cualitativa y cuantitativa. Calculadora interactiva de diagnóstico metodológico, dashboard de Data Insights con Chart.js, formulario de contacto vía serverless y diseño glassmorphism con tema oscuro.',
    image: '/portfolio/noema.webp',
    tags: ['React', 'TypeScript', 'Vite', 'Chart.js', 'SEO'],
    metrics: [
      { label: 'Stack', value: 'React + Vite' },
      { label: 'Features', value: 'Calculadora + Charts' },
    ],
    highlights: [
      'Calculadora interactiva de diagnóstico metodológico',
      'Dashboard de Data Insights (Chart.js)',
      'Diseño glassmorphism con tema oscuro (#11171D)',
      'SEO con JSON-LD Schema.org y Open Graph',
      'Formulario con Vercel Serverless Functions',
      'Alineación ESOMAR & ISO 20252',
    ],
    link: 'https://noema.com.py',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'celstore',
    title: 'CelStore — Flagship Store de Smartphones & Hardware',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce',
    client: 'CelStore Precision · Hardware Store',
    description:
      'E-commerce de alta gama para smartphones y hardware de precisión. Incluye visor 3D interactivo con Three.js, catálogo multi-boutique (Flagships, Vintage, Accesorios), configurador de acabados y almacenamiento, pagos seguros con MercadoPago y control de stock atómico con Supabase.',
    image: '/portfolio/celstore.webp',
    tags: ['Next.js', 'Three.js', 'Supabase', 'MercadoPago', '3D UI'],
    metrics: [
      { label: 'Stack', value: 'Next.js + 3D' },
      { label: 'Pagos', value: 'MercadoPago' },
    ],
    highlights: [
      'Visor 3D interactivo con Three.js y renderizado acelerado en GPU',
      'Catálogo técnico multi-boutique: Flagships, Vintage y Accesorios',
      'Configurador en tiempo real de chasis de titanio y almacenamiento',
      'Pasarela de pagos integrada con MercadoPago SDK v2',
      'Arquitectura con Supabase multi-tenant y stock atómico en tiempo real',
      'Diseño Precision UI ultra-dark con microinteracciones y atajos de teclado',
    ],
    link: 'https://multi-tiendas-celphone.vercel.app',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'coleccion-patrimonial',
    title: 'Colección Patrimonial & Archivo Histórico',
    category: 'web',
    categoryLabel: 'Landing & Web',
    client: 'Colección Patrimonial · Chile',
    description:
      'Museo digital de un fondo histórico chileno con vocación de donación museográfica: catálogo curatorial de libros antiguos, cerámica colonial con pan de oro, manuscritos republicanos, obras de arte y máquinas de escribir de época, con protocolo formal de donación a instituciones.',
    image: '/portfolio/coleccion-patrimonial.webp',
    tags: ['React', 'Vite', 'Tailwind', 'Museo Digital'],
    metrics: [
      { label: 'Stack', value: 'Vite' },
      { label: 'Tipo', value: 'Museo Digital' },
    ],
    highlights: [
      'Vitrina interactiva con lupa curatorial y piezas en 3D',
      'Catálogo de piezas con estado de conservación y procedencia',
      'Línea de tiempo histórica y filosofía curatorial',
      'Protocolo de donación museográfica a museos de Chile',
    ],
    link: 'https://coleccion-patrimonial-chile.vercel.app',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'bilex',
    title: 'Bilex — Traductor de PDFs e Imágenes',
    category: 'web',
    categoryLabel: 'Herramienta Web',
    client: 'Bilex · Herramienta de Traducción Bilingüe',
    description:
      'Aplicación web para traducir documentos completos (PDFs e imágenes) con vista dual bilingüe sincronizada. OCR con Tesseract.js, múltiples motores de traducción (Gemini, Groq, DeepL, OpenAI, Claude), exportación a PDF, TXT, Markdown y sesiones JSON.',
    image: '/portfolio/bilex.webp',
    tags: ['React', 'TypeScript', 'Vite', 'OCR', 'PDF', 'Traducción'],
    metrics: [
      { label: 'Stack', value: 'React + Vite' },
      { label: 'Tipo', value: 'Herramienta OCR/IA' },
    ],
    highlights: [
      'Extracción de texto de PDFs digitales y escaneados (OCR WASM)',
      'Lector bilingüe dual sincronizado párrafo a párrafo',
      '7 motores de traducción modulares con modo demo offline',
      'Exportación multi-formato: PDF bilingüe, TXT, Markdown, JSON',
      'Detección automática de idioma con franc-min',
      'Tema oscuro/claro y diseño responsive',
    ],
    link: 'https://bilex-tau.vercel.app',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'owleye',
    title: 'OwlEyeEngine — Ciberseguridad & Defensa Activa',
    category: 'saas',
    categoryLabel: 'SaaS & Cloud',
    client: 'OwlEyeEngine · Motor de Seguridad',
    description:
      'Plataforma de ciberseguridad de monitoreo en tiempo real: inspección de procesos y red de bajo nivel (psutil), motor heurístico de puntuación de amenazas (0-100), mitigación activa (auto-kill de procesos y bloqueo de IPs en firewall) y dashboard web glassmorphic con stream en vivo vía WebSocket.',
    image: '/portfolio/owleye.webp',
    tags: ['Python', 'FastAPI', 'WebSocket', 'psutil', 'Active Defense'],
    metrics: [
      { label: 'Stack', value: 'Python + FastAPI' },
      { label: 'Tipo', value: 'Seguridad / EDR' },
    ],
    highlights: [
      'Detección heurística con scoring de amenazas (LOW→CRITICAL)',
      'Defensa activa: auto-kill de procesos y bloqueo de IPs en firewall',
      'Monitoreo de procesos y red de bajo nivel (psutil)',
      'Dashboard glassmorphic en tiempo real con WebSocket',
      'Modo demo con datos simulados para despliegue serverless',
      'Alertas por Telegram y registro sigiloso persistente',
    ],
    link: 'https://owl-eye-engine.exedevcentral.workers.dev/',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'owleye-v5',
    title: 'OwlEyeEngine v5.0 — Panel Editorial de Seguridad Linux',
    category: 'saas',
    categoryLabel: 'Ciberseguridad EDR & Compliance',
    client: 'OwlEyeEngine · Linux EDR',
    description:
      'Explorador interactivo de la arquitectura de OwlEyeEngine v5.0: 10 gráficos SVG sobre agente C11 de 34 KB, sondas eBPF, 8 controles CIS/OWL, matriz MITRE ATT&CK y las 24 rutas FastAPI, con 7 temas verificados WCAG 2.2 AA y despliegue en Cloudflare Workers.',
    image: '/portfolio/owleye-v5.webp',
    tags: [
      'Cloudflare Workers',
      'Vite + TS',
      'eBPF / C11',
      'CIS OWL',
      'MITRE ATT&CK',
      'WCAG 2.2 AA',
    ],
    metrics: [
      { label: 'Gráficos', value: '10 SVG' },
      { label: 'Rutas', value: '24 FastAPI' },
    ],
    highlights: [
      '10 visualizaciones SVG interactivas: matriz de subsistemas, dumbbell de lenguajes, auditoría CIS/OWL, timeline de commits, columnas, heatmap, waffle, Likert, scatter y barras de rutas',
      'Datos del repositorio real: 100 archivos, 74 commits, 9 lenguajes, 340.8 KB de código y 24 endpoints FastAPI con comandos curl listos para copiar',
      '8 controles CIS/OWL auditables y matriz MITRE ATT&CK con tooltips, navegación por teclado y panel de atajos',
      '7 temas editoriales verificados WCAG 2.2 AA (34 pares de color por tema) con persistencia local',
      'Sincronización opcional con GitHub API y snapshot embebido como fallback; servido desde Cloudflare Workers con headers de seguridad estrictos',
    ],
    link: 'https://owl-eye-engine.exedevcentral.workers.dev/',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'fixi',
    title: 'FIXI — Marketplace de Servicios Locales',
    category: 'ecommerce',
    categoryLabel: 'Marketplace',
    client: 'FIXI · Marketplace On-Demand',
    description:
      'Plataforma inteligente que conecta profesionales de oficio (jardinería, electricidad, fletes, plomería, pintura y más) con clientes en tiempo real. Contacto directo por WhatsApp, sistema de alertas con geolocalización, tablero de trabajos solicitados, perfiles con valoraciones y experiencia inmersiva con 3D.',
    image: '/portfolio/fixi.webp',
    tags: ['React', 'Vite', 'Three.js', 'Supabase', 'Marketplace'],
    metrics: [
      { label: 'Stack', value: 'React + Vite' },
      { label: 'Servicios', value: 'Marketplace + GPS' },
    ],
    highlights: [
      'Hero inmersivo con visual 3D (Three.js + React Three Fiber)',
      'Contacto directo profesional ↔ cliente por WhatsApp',
      'Alertas de solicitudes y trabajos con geolocalización',
      'Tablero de trabajos solicitados y perfiles con valoraciones',
      'Backend con Supabase (auth + datos) y modo demo offline',
      'Zonas de cobertura: Hub metropolitano y despliegue regional',
    ],
    link: 'https://fixi-phi.vercel.app/',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'sportmanager',
    title: 'SportManager / PlayHub — Gestión Deportiva SaaS',
    category: 'turnos',
    categoryLabel: 'Turnos & Reservas',
    client: 'SportManager · Centros Deportivos',
    description:
      'Plataforma SaaS completa de gestión para complejos deportivos: reservas multi-espacio con calendario visual, pagos por webhook Mercado Pago, CRM de clientes, importación masiva desde Excel, notificaciones email/WhatsApp y analítica en tiempo real. Arquitectura multi-tenant con Supabase, anti doble-reserva con EXCLUDE GiST y roles por complejo.',
    image: '/portfolio/sportmanager.webp',
    tags: ['Next.js 16', 'Supabase', 'Mercado Pago', 'SaaS', 'Multi-Tenant'],
    metrics: [
      { label: 'Stack', value: 'Next.js + Supabase' },
      { label: 'Tipo', value: 'SaaS Multi-Tenant' },
    ],
    highlights: [
      'Calendario visual multi-espacio con anti doble-reserva (GiST EXCLUDE)',
      'Pagos confirmados solo por webhook Mercado Pago (idempotentes)',
      'CRM completo: ficha de cliente, historial, gasto total y preferencias',
      'Importación masiva desde Excel con staging, deduplicación y auditoría',
      'Notificaciones email/WhatsApp según canal preferido del cliente',
      'Roles por complejo (Owner/Admin/Operador/Plataforma) con RLS',
      'Dashboard con KPIs, ocupación, ingresos y analítica en tiempo real',
      'Multi-deporte por diseño: pádel, tenis, fútbol, natación, yoga y más',
    ],
    link: 'https://sportmanager-playhub.vercel.app',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
  {
    id: 'pelu-rosario',
    title: 'Pelu Rosario — Barbería Boutique & Visagismo IA',
    category: 'turnos',
    categoryLabel: 'Turnos & E-Commerce',
    client: 'Peluquería Rosario · El Búho Dorado (Est. 1947)',
    description:
      'Plataforma integral para barbería clásica y boutique capilar: sistema de reservas online con confirmación instantánea vía WhatsApp y señas protegidas, catálogo interactivo de cortes con efectos hover reveal, boutique e-commerce de productos y asistente biométrico de visagismo capilar con IA.',
    image: '/portfolio/pelu-rosario.webp',
    tags: ['React 19', 'Vite', 'Tailwind CSS', 'Visagismo IA', 'Turnos', 'E-Commerce'],
    metrics: [
      { label: 'Stack', value: 'React + Vite' },
      { label: 'Innovación', value: 'Visagismo IA' },
    ],
    highlights: [
      'Reserva de turnos con confirmación en tiempo real por WhatsApp y código QR',
      'Diagnóstico biométrico y visagismo capilar inteligente con proporción áurea',
      'Catálogo de estilos y tendencias con microinteracciones y efectos hover reveal',
      'Boutique capilar con carrito de compras sincronizado y checkout ágil',
      'Panel administrativo para gestión de agenda, CRM de clientes y stock de productos',
      'Diseño editorial de alta gama: tradición rosarina y estética de ciudad y campo',
    ],
    link: 'https://pelu-rosario.vercel.app/',
    status: 'live',
    statusLabel: 'EN PRODUCCIÓN',
  },
]
