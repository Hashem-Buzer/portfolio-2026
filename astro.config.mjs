// @ts-check
import react from '@astrojs/react'
import vercel from '@astrojs/vercel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

// Static site: / is English, /ar/ is Arabic. React only hydrates the interactive islands.
// Vercel serves the pre-rendered pages; no server code runs.
export default defineConfig({
  output: 'static',
  adapter: vercel(),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
})
