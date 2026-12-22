import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const page = (p: string) => resolve(import.meta.dirname, p)

// https://vite.dev/config/
// One HTML file per page, so the inner pages don't download the hero's WebGL code.
export default defineConfig({
  // '/' locally; the GitHub Pages workflow sets VITE_BASE=/presso/ because the site lives in that folder
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: {
        main: page('index.html'),
        product: page('product/index.html'),
        about: page('about/index.html'),
        recipes: page('recipes/index.html'),
        contact: page('contact/index.html'),
        checkout: page('checkout/index.html'),
        faq: page('faq/index.html'),
        policies: page('policies/index.html'),
      },
    },
  },
})
