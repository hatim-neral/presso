import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const page = (p: string) => resolve(import.meta.dirname, p)

// https://vite.dev/config/
// One HTML file per page, so the inner pages don't download the hero's WebGL code.
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: {
        main: page('index.html'),
        checkout: page('checkout/index.html'),
        faq: page('faq/index.html'),
        policies: page('policies/index.html'),
      },
    },
  },
})
