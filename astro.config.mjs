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
    // Pre-bundle Base UI (shadcn) up front. Otherwise Vite finds these imports late, re-bundles
    // mid-session, and islands fail to load with "504 Outdated Optimize Dep" (dev only).
    optimizeDeps: {
      include: [
        '@base-ui/react/direction-provider',
        '@base-ui/react/switch',
        '@base-ui/react/toggle',
        '@base-ui/react/toggle-group',
        '@base-ui/react/button',
        'gsap',
        'gsap/ScrollTrigger',
      ],
    },
  },
})
