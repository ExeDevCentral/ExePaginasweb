/** @type {import('next').NextConfig} */
const isDevelopment = process.env.NODE_ENV !== 'production'
const developmentScriptSources = isDevelopment ? " 'unsafe-eval'" : ''
const productionCspDirectives = !isDevelopment ? '; upgrade-insecure-requests' : ''
const developmentConnectSources = isDevelopment
  ? ' http://localhost:* ws://localhost:* ws://127.0.0.1:* http://127.0.0.1:*'
  : ''
const posthogApiHost = (process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com').replace(
  /\/+$/,
  ''
)
const posthogAssetsHost = posthogApiHost.includes('eu.i.posthog.com')
  ? 'https://eu-assets.i.posthog.com'
  : 'https://us-assets.i.posthog.com'
const posthogConnectSource = process.env.NEXT_PUBLIC_POSTHOG_HOST
  ? ` ${posthogApiHost}`
  : ''

const nextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  outputFileTracingExcludes: {
    '*': [
      'node_modules/@swc/core-linux-x64-gnu/**',
      'node_modules/@swc/core-linux-x64-musl/**',
      'node_modules/@esbuild/**',
      'node_modules/esbuild/**',
      'node_modules/typescript/**',
      'node_modules/puppeteer-core/**',
      'node_modules/playwright/**',
      'node_modules/@playwright/**',
      'node_modules/@axe-core/**',
      'node_modules/eslint/**',
      'node_modules/prettier/**',
      'node_modules/vitest/**',
      'public/**',
      'docs/**',
      'tests/**',
      'scripts/**',
      'resend-templates/**',
      '.git/**',
    ],
  },
  env: {
    NEXT_PUBLIC_IS_VERCEL: process.env.VERCEL || '',
  },
  transpilePackages: ['three', '@tanstack/react-query'],
  experimental: {
    optimizePackageImports: [
      'three',
      '@tanstack/react-query',
      '@tanstack/react-table',
      'framer-motion',
      'lucide-react',
      'zod',
      'posthog-js',
      'sonner',
      'cmdk',
      '@supabase/supabase-js',
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'bksonxnxshxinqffswqc.supabase.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.paypalobjects.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'raw.githack.com',
        pathname: '/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          {
            key: 'Content-Security-Policy',
            value:
              `default-src 'self'; script-src 'self' 'unsafe-inline'${developmentScriptSources} https://www.paypal.com https://www.paypalobjects.com https://*.chatbase.co https://fonts.googleapis.com https://accounts.google.com https://va.vercel-scripts.com https://vercel.live https://*.vercel.live https://*.pusher.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://vercel.live; img-src 'self' data: https: blob: https://vercel.live https://*.vercel.live; font-src 'self' https://fonts.gstatic.com data: https://vercel.live https://assets.vercel.com; connect-src 'self'${developmentConnectSources}${posthogConnectSource} https://bksonxnxshxinqffswqc.supabase.co https://api.resend.com https://api.groq.com https://generativelanguage.googleapis.com https://www.paypal.com https://www.sandbox.paypal.com https://api.paypal.com https://api-m.paypal.com https://api-m.sandbox.paypal.com https://*.chatbase.co https://va.vercel-scripts.com https://vitals.vercel-insights.com https://raw.githack.com https://raw.githubusercontent.com https://vercel.live https://*.vercel.live https://*.pusher.com https://sockjs-mt1.pusher.com wss://*.pusher.com https://us.i.posthog.com https://eu.i.posthog.com https://*.posthog.com wss://*.posthog.com https://static.cloudflareinsights.com; frame-src 'self' https://www.paypal.com https://www.paypalobjects.com https://www.sandbox.paypal.com https://accounts.google.com https://*.chatbase.co https://vercel.live https://*.vercel.live; worker-src 'self' blob:; manifest-src 'self' https://vercel.com https://*.vercel.app; form-action 'self' https://www.paypal.com https://www.paypalobjects.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'${productionCspDirectives}`,
          },
        ],
      },
      {
        source: '/auth/callback',
        headers: [
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' },
          { key: 'Pragma', value: 'no-cache' },
        ],
      },
      // Caching estratégico para API
      {
        source: '/api/dashboard/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'private, max-age=300, stale-while-revalidate=600',
          },
        ],
      },
      // Caching inmutable para assets estáticos
      {
        source: '/(images|portfolio|assets)/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Headers compatibles con crawlers de Meta / WhatsApp / Telegram para OG images
      {
        source: '/og-image.:ext(png|jpg|webp)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'cross-origin',
          },
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
        ],
      },
      // Sin cache para webhooks
      {
        source: '/api/paypal-webhook',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate',
          },
        ],
      },
      {
        source: '/api/webhooks/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate',
          },
        ],
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: `${posthogAssetsHost}/static/:path*`,
      },
      {
        source: '/ingest/:path*',
        destination: `${posthogApiHost}/:path*`,
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/:path(blog.*)',
        destination: '/',
        permanent: true,
      },
      {
        source: '/blog/:path*',
        destination: '/',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
