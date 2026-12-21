import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  /*
   * Where the app is hosted. "/" by default; set VITE_BASE (for example
   * "/dashboard/" or "/nikis-analytics/") when the final address is known.
   * Routing uses the URL hash, so no server rewrite rules are needed.
   */
  const base = env.VITE_BASE?.trim() || '/'

  /*
   * App icons are made by `node scripts/make-icons.mjs` from
   * public/hotel/logo.png. Until they exist, the manifest and the <link>
   * tags simply leave them out instead of pointing at missing files.
   */
  const hasIcon = (name: string) =>
    existsSync(resolve(process.cwd(), 'public/icons', name))

  const manifestIcons = [
    ['pwa-192.png', '192x192', 'any'],
    ['pwa-512.png', '512x512', 'any'],
    ['pwa-maskable-512.png', '512x512', 'maskable'],
  ]
    .filter(([file]) => hasIcon(file))
    .map(([file, sizes, purpose]) => ({
      src: `icons/${file}`,
      sizes,
      type: 'image/png',
      purpose,
    }))

  const iconLinks: Plugin = {
    name: 'luxarna-icon-links',
    transformIndexHtml() {
      const tags: Array<{ tag: string; attrs: Record<string, string> }> = []

      if (hasIcon('apple-touch-icon.png')) {
        tags.push({
          tag: 'link',
          attrs: {
            rel: 'apple-touch-icon',
            sizes: '180x180',
            href: `${base}icons/apple-touch-icon.png`,
          },
        })
      }

      for (const size of ['32', '48']) {
        if (hasIcon(`favicon-${size}.png`)) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'icon',
              type: 'image/png',
              sizes: `${size}x${size}`,
              href: `${base}icons/favicon-${size}.png`,
            },
          })
        }
      }

      return tags.map((tag) => ({ ...tag, injectTo: 'head' as const }))
    },
  }

  return {
    base,
    plugins: [
      react(),
      iconLinks,
      VitePWA({
        // New versions install by themselves; src/pwa.ts decides when to
        // reload (never in the middle of use), so no plugin-injected
        // register script.
        registerType: 'autoUpdate',
        injectRegister: false,
        strategies: 'injectManifest',
        srcDir: 'pwa',
        filename: 'sw.js',
        manifestFilename: 'manifest.webmanifest',
        manifest: {
          name: 'Luxarna Analytics',
          short_name: 'Luxarna',
          description: 'Revenue, sales and stock for Luxarna Hotel & Spa',
          start_url: './',
          scope: './',
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#0a2a22',
          theme_color: '#f1ece0',
          lang: 'en',
          icons: manifestIcons,
        },
        injectManifest: {
          // The app shell only: HTML, JS, CSS, fonts, icons and the two
          // hotel photos. No data is ever precached.
          globPatterns: ['**/*.{html,js,css,woff2,png,svg,jpg}'],
          // public/icons.svg is not used by the app.
          globIgnores: ['**/icons.svg'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        },
      }),
    ],
  }
})
