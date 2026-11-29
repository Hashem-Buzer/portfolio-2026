# Hashem Buzer: portfolio

One-page bilingual (English / Arabic) portfolio. React 18, Three.js, Vite. The 3D piece is a dot map of the Mediterranean with arcs from Benghazi to the places the work happened.

- Edit all text in `src/content.js`. Lines marked TODO need real details.
- `npm install`, then `npm run dev` to work locally, `npm run build` for the `dist/` folder.

Performance: the Three.js scene loads lazily, caps pixel ratio, pauses when off-screen or the tab is hidden, and shows a still frame for users who prefer reduced motion.

The map dots come from Natural Earth land data (`world-atlas`). To rebuild `src/map.js`, run `node scripts/make-map.mjs`.
