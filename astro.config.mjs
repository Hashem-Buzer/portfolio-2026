import { defineConfig } from 'astro/config'
import react from '@astrojs/react'

// Static site: / is English, /ar/ is Arabic. React only hydrates the interactive islands.
export default defineConfig({
  integrations: [react()],
})
