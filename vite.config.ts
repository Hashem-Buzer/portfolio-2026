import { defineConfig } from 'vite-plus'

// Vite+ (vp): lint, format and staged-file checks. Astro still runs its own dev server and build.
const ignorePatterns = ['node_modules/**', 'dist/**', '.astro/**', '.vercel/**', 'src/map.js', 'src/world.js']

export default defineConfig({
  lint: {
    ignorePatterns,
    options: {
      typeAware: false,
      typeCheck: false,
    },
  },
  fmt: {
    ignorePatterns,
    singleQuote: true,
    semi: false,
    sortPackageJson: true,
  },
  staged: {
    '*.{js,ts,jsx,tsx,json,jsonc,css,md}': 'vp check --fix',
  },
})
