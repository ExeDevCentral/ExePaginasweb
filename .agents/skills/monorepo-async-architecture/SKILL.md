---
name: monorepo-async-architecture
description: Production architecture playbook modeled on ArtCraft (Rust + TypeScript monorepo, shared API/SQLx contracts, async AI generation job pipelines, 4-store separation, dual session/API-key HTTP surfaces, and multi-Worker Cloudflare isolation). Use when designing or auditing full-stack monorepos, async job/webhook workers, AI media generation pipelines, credit/wallet billing flows, or multi-app Cloudflare Workers deployments.
---

# Monorepo & Async Job Pipeline Architecture (ArtCraft Blueprint)

Patrón de referencia para plataformas full-stack de alto rendimiento que combinan servicios backend compilados (Rust/Actix/Tokio o equivalentes tipados), workers asíncronos, bibliotecas compartidas y múltiples frontends web/desktop.

## 1. Contratos Compartidos como Única Fuente de Verdad

Cuando un sistema tiene HTTP API, workers en segundo plano, CLI y varios frontends, nunca duplicar tipos ni consultas SQL:

- **Capa de acceso a datos compartida (`mysql_queries` / SQLx offline)**:
  - Todas las queries viven en un único módulo/crate consumido por handlers HTTP, workers y herramientas CLI.
  - Usar metadatos offline versionados (`SQLX_OFFLINE=true cargo check`) para compilar en CI sin base activa; regenerar metadatos contra la base migrada tras cambiar SQL.
- **Contratos API y clientes generados/compartidos**:
  - Tipos de request/response/error en un paquete central (`api_defs`) consumido por cliente backend (`api_client`) y librería TypeScript (`frontend/libs/api`).
  - **Router de proveedores (`router`)**: aísla el protocolo de cada proveedor externo de IA/medios, normalizando estimación de costos y despacho de requests.
- **Límites de workspace (`Nx` / monorepo)**:
  - Apps delgadas (`webapp` Vite + Zustand/Signals + Three.js, `website` Next.js, `admin-dashboard`, `api-docs`) apoyadas sobre librerías compartidas (`libs/api`, `libs/components`, `libs/omni-gen`, `libs/tauri-api` con fallback browser-safe).

## 2. Pipeline Asíncrono de Jobs y Facturación por Créditos

Nunca bloquear un endpoint HTTP esperando inferencia de IA, renderizado o procesamiento multimedia:

1. **Admisión síncrona rápida**: autenticar → validar payload y media de entrada → verificar permisos y saldo de créditos → calcular costo y debitar wallet en transacción → despachar al router de proveedores → persistir `inference_job` en SQL → devolver `inference_job_token` al cliente.
2. **Completado asíncrono (Webhooks o Polling Workers)**:
   - Un worker recibe el webhook o consulta al proveedor hasta finalizar.
   - Descarga el binario resultante a almacenamiento de objetos (S3/R2), registra metadatos en SQL y enlaza el asset al job.
   - Workers secundarios desacoplados generan derivados (miniaturas de video, compresión, índices).
3. **Consumo en cliente**: polling ligero sobre `/v1/jobs` o `/v1/omni_api/job_status/job/{token}` y entrega de assets siempre vía CDN.

## 3. Separación de 4 Almacenes (Storage Split)

| Almacén | Responsabilidad estricta |
| :--- | :--- |
| **SQL transaccional (MySQL/PostgreSQL)** | Cuentas, metadatos de media, jobs de inferencia, wallets y facturación (ACID) |
| **Redis** | Caché caliente, rate limiting y progreso efímero de jobs |
| **Search (Elasticsearch / FTS)** | Índices y búsquedas de texto/catálogo |
| **Object Storage (S3 / Cloudflare R2)** | Uploads crudos, assets generados y derivados servidos por CDN |

## 4. Doble Superficie HTTP (Sesión vs API Programática)

- **Superficie de aplicación (`/v1/omni_gen/*`, `/v1/jobs`)**: autenticada por sesión de usuario; endpoints de descubrimiento de modelos (`/models/*`) y estimación de costo (`/cost/*`) accesibles sin sesión para reducir fricción.
- **Superficie programática (`/v1/omni_api/*`)**: autenticada por `Authorization: Bearer <api-key>` (habilitable por cuenta), exponiendo generación, upload y polling por token.
- **Salud y configuración**: endpoint liviano `GET /_status`; jerarquía explícita de archivos `.env` por entorno evitando depender de un único `.env` raíz ambiguo.

## 5. Aislamiento Multi-Worker en Cloudflare y Automatización de Releases

- **1 Worker = 1 comando explícito + 1 `wrangler.jsonc` aislado**:
  - Usar siempre scripts dedicados (`npm run build:<app>` / `npm run deploy:<app>`) con configuración Wrangler propia (`website`, `webapp`, `dashboard`, `docs`).
  - Nunca usar comandos raíz genéricos (`npx wrangler deploy`) para apps secundarias ni mezclar secretos de firma (`LAUNCHER_CATALOG_SIGNING_KEY`) en Workers que no firman catálogos.
  - **OpenAPI estático en Workers**: cuando la especificación OpenAPI se genera con un binario compilado (p. ej. Rust `docs-cli`) que el entorno de build del Worker no ejecuta, versionar el artefacto generado en `public/` y validar en CI.
- **Regla de registro dual para releases automatizados**:
  - Al agregar un nuevo repositorio/app a un workflow de actualización automática de versiones (tags `vX.Y.Z`), registrarlo **simultáneamente** en el array del workflow CI (`.github/workflows/update-*-versions.yml`) **y** en el catálogo de releases del frontend (`crafting-app-releases.ts`). Registrar solo uno deja la automatización incompleta.
