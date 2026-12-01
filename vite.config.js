import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Configuration Vite + PWA.
// Le plugin PWA génère le "service worker" qui met l'app en cache
// pour qu'elle s'ouvre même sans réseau, et le manifeste qui la rend installable.
export default defineConfig({
  // Chemins relatifs : l'app marche à n'importe quelle adresse,
  // par ex. https://ton-pseudo.github.io/neonfit/ (GitHub Pages).
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'NeonFit — Régime & Sport',
        short_name: 'NeonFit',
        description: 'Suivi de régime et de sport gamifié',
        lang: 'fr',
        theme_color: '#07060f',
        background_color: '#07060f',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Les requêtes vers Firebase ne passent pas par le cache :
        // Firestore gère lui-même son mode hors ligne.
        navigateFallbackDenylist: [/^\/__\//],
        // Images des exercices : gardées en cache après le 1er affichage (dispo hors ligne).
        runtimeCaching: [{
          urlPattern: /^https:\/\/raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\//,
          handler: 'CacheFirst',
          options: {
            cacheName: 'exercise-images',
            expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 365 },
            cacheableResponse: { statuses: [0, 200] },
          },
        }],
      },
    }),
  ],
})
