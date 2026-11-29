# Hashem Buzer: portfolio

One-page bilingual portfolio built with Astro, React islands and Three.js. English is served at `/`, Arabic (right to left) at `/ar/`. The 3D piece is a dot map of the Mediterranean, with arcs from Benghazi to the places the work happened.

- Edit all text in `src/content.js`. Lines marked TODO need real details.
- `npm install`, then `npm run dev` to work locally (http://localhost:4321, or the port you pass with `--port`), `npm run build` for the static `dist/` folder, `npm run preview` to serve the build.

Layout: `src/layouts/Page.astro` renders the page for one language; `src/pages/index.astro` and `src/pages/ar/index.astro` pick the language. Interactive parts are React islands in `src/islands.jsx`. They share the place lit on the map, so hovering a work or experience row flies the map in the hero.

Performance: everything is pre-rendered to HTML. The header, status bar and hero hydrate on load; the other sections hydrate when scrolled into view. The Three.js scene loads lazily, caps pixel ratio, pauses when off-screen or the tab is hidden, and shows a still frame for users who prefer reduced motion.

The map dots come from Natural Earth land data (`world-atlas`). To rebuild `src/map.js`, run `node scripts/make-map.mjs`.
