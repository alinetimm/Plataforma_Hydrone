import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// PWA: o app abre sem internet (campo, tanque, praia). O service worker guarda o
// app inteiro; os dados vêm do cache local do Firestore (ver src/firebase.js).
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'hydrone-logo.png', 'hydrone-mark.png'],
      manifest: {
        name: 'Plataforma Hydrone',
        short_name: 'Hydrone',
        description: 'O projeto Hydrone, a trilha de primeiros passos e o planejador de ensaios.',
        lang: 'pt-BR',
        theme_color: '#12185a',
        background_color: '#0f1650',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
        // O bundle principal passa de 1,5 MB (jsPDF, recharts, Firebase).
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/__\//, /^\/api\//],
        runtimeCaching: [
          {
            // Fontes (Contrail One, Inter, Nunito): sem elas offline o app cai na fonte do sistema.
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],
})
