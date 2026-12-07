// The HB monogram as SVG paths, shared by the starting screen (Intro.astro) and the header mark.
// Drawn as outlines with rounded corners so it can be traced stroke by stroke, then filled.
// The B's two counters are separate paths; fill-rule evenodd cuts them out of the B.

export const HB_VIEWBOX = '0 0 132 88'

export const HB_H =
  'M4 10a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v22h12v-22a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v68a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6v-26h-12v26a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6Z'

export const HB_B =
  'M62 10a6 6 0 0 1 6-6h30a20 19 0 0 1 10 38a22 21 0 0 1-8 42h-32a6 6 0 0 1-6-6Z' +
  'M80 18h14a9 9 0 0 1 0 18h-14Z' +
  'M80 50h16a10 10 0 0 1 0 20h-16Z'
