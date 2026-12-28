/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

// No GitHub Pages o app fica em /<repositório>/; localmente, na raiz.
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // As fontes .ttf entram no cache para o PDF funcionar offline.
      workbox: { globPatterns: ['**/*.{js,css,html,ttf}'] },
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Gestando — cuidando de vocês',
        short_name: 'Gestando',
        description: 'Acompanhamento acolhedor da gestação para mães e pais.',
        lang: 'pt-BR',
        theme_color: '#E9806E',
        background_color: '#FFF8F3',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Opcionais do jsPDF (HTML/SVG → PDF) que não usamos: fora do pacote.
      ...Object.fromEntries(
        ['html2canvas', 'dompurify', 'canvg'].map((d) => [d, fileURLToPath(new URL('./src/infrastructure/pdf/unusedDependency.ts', import.meta.url))]),
      ),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    env: { RTL_SKIP_AUTO_CLEANUP: 'true' },
    include: ['src/**/*.test.{ts,tsx}', 'features/**/*.steps.{ts,tsx}'],
  },
});
