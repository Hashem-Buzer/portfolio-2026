// Biome's GritQL rule (.biome/plugins/no-raw-values.grit) cannot read .astro markup, so this does
// the same check there: a class like text-[17px] or bg-[#7c3aed] skips the theme tokens and fails.
// Run with `bun run check:tokens`; no output means it passed.
import { Glob } from 'bun'

const raw = /\b(bg|text|border|rounded|p|px|py|m|mx|my|gap|w|h)-\[[^\]]+\]/
let found = 0
for await (const file of new Glob('src/**/*.astro').scan('.')) {
  if (/[\\/]ui[\\/]/.test(file)) continue
  const lines = (await Bun.file(file).text()).split('\n')
  lines.forEach((line, i) => {
    if (raw.test(line)) {
      console.log(`${file}:${i + 1}: ${line.trim()}`)
      found++
    }
  })
}
if (found) {
  console.error(`\n${found} raw value(s) in .astro files. Use a token: bg-primary, text-lg, rounded-md.`)
  process.exit(1)
}
