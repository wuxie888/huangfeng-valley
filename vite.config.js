import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  base: './',
  plugins: [tailwind()],
  build: { chunkSizeWarningLimit: 900, assetsInlineLimit: 0, target: 'es2022', modulePreload: false },
})
