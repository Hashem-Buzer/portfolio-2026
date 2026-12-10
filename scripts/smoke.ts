// Smoke test: open every page the site builds and check it is really served.
// For each page: HTTP 200, a non-empty <title>, and every local link or asset on it loads.
//
//   bun run smoke                                   checks http://localhost:4321 (bun run preview)
//   bun run smoke https://example.com               checks a live site
//   BASE_URL=https://example.com bun run smoke      same, from the environment
//
// The page list comes from the build output (dist/**/index.html), so it never goes stale.
// Run `bun run build` first. With no dist/ folder it crawls same-site links from "/" instead.
// Exit code 0 means every page passed; 1 means at least one failed.
import { existsSync } from 'node:fs'
import { Glob } from 'bun'

const base = (process.argv[2] ?? process.env.BASE_URL ?? 'http://localhost:4321').replace(/\/+$/, '')
const origin = new URL(base).origin
const MAX_CRAWL = 50

type Page = { path: string; title: string; links: string[] }

// dist/resume/x/index.html -> /resume/x/
async function pagesFromBuild(): Promise<string[]> {
  const paths: string[] = []
  for await (const file of new Glob('**/index.html').scan('dist')) {
    const dir = file.replaceAll('\\', '/').replace(/index\.html$/, '')
    paths.push(`/${dir}`)
  }
  return paths.sort()
}

// Read the title and every local href/src/srcset on the page with Bun's HTMLRewriter.
async function read(path: string, res: Response): Promise<Page> {
  let title = ''
  const links = new Set<string>()
  const add = (value: string | null) => {
    if (!value || value.startsWith('#') || /^(data|mailto|tel|javascript|blob):/i.test(value)) return
    const url = new URL(value, base + path)
    if (url.origin === origin) links.add(url.pathname + url.search)
  }
  const rewriter = new HTMLRewriter()
    // the document title only, not an SVG <title> in the body
    .on('head > title', {
      text(t) {
        title += t.text
      },
    })
    .on('a[href], link[href]', {
      element(el) {
        const rel = el.getAttribute('rel') ?? ''
        if (/\b(preconnect|dns-prefetch)\b/.test(rel)) return
        add(el.getAttribute('href'))
      },
    })
    .on('script[src], img[src], source[src], video[src], audio[src], iframe[src]', {
      element(el) {
        add(el.getAttribute('src'))
      },
    })
    // Astro islands load their code from these attributes, not from a <script src>
    .on('astro-island', {
      element(el) {
        add(el.getAttribute('component-url'))
        add(el.getAttribute('renderer-url'))
      },
    })
    .on('img[srcset], source[srcset]', {
      element(el) {
        for (const part of (el.getAttribute('srcset') ?? '').split(',')) add(part.trim().split(/\s+/)[0] || null)
      },
    })
  await rewriter.transform(res).text()
  return { path, title: title.trim(), links: [...links] }
}

async function crawl(): Promise<string[]> {
  const seen = new Set(['/'])
  const queue = ['/']
  while (queue.length && seen.size < MAX_CRAWL) {
    const path = queue.shift() as string
    const res = await fetch(base + path)
    if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) continue
    for (const link of (await read(path, res)).links) {
      const p = link.split('?')[0]
      if (!seen.has(p) && !/\.[a-z0-9]+$/i.test(p)) {
        seen.add(p)
        queue.push(p)
      }
    }
  }
  return [...seen].sort()
}

const fromBuild = existsSync('dist')
const paths = fromBuild ? await pagesFromBuild() : await crawl()
console.log(`Smoke test on ${base}: ${paths.length} page(s), list from ${fromBuild ? 'dist/' : 'a crawl of /'}\n`)
if (paths.length === 0) {
  console.error('No pages found. Run `bun run build` first.')
  process.exit(1)
}

const linkStatus = new Map<string, Promise<number>>()
const check = (link: string) => {
  if (!linkStatus.has(link)) {
    linkStatus.set(
      link,
      fetch(base + link).then(
        async (r) => {
          await r.arrayBuffer()
          return r.status
        },
        () => 0,
      ),
    )
  }
  return linkStatus.get(link) as Promise<number>
}

let failed = 0
for (const path of paths) {
  const problems: string[] = []
  let page: Page | undefined
  try {
    const res = await fetch(base + path)
    if (res.status !== 200) problems.push(`status ${res.status}`)
    else page = await read(path, res)
  } catch (e) {
    problems.push(`could not load: ${(e as Error).message}`)
  }
  if (page) {
    if (!page.title) problems.push('empty or missing <title>')
    const statuses = await Promise.all(page.links.map(check))
    page.links.forEach((link, i) => {
      if (statuses[i] !== 200) problems.push(`broken link ${link} (${statuses[i] || 'no response'})`)
    })
  }
  if (problems.length) {
    failed++
    console.log(`FAIL ${path}`)
    for (const p of problems) console.log(`     ${p}`)
  } else {
    console.log(`ok   ${path}  "${page?.title}"  ${page?.links.length} local link(s)`)
  }
}

console.log(`\n${paths.length - failed} passed, ${failed} failed, ${linkStatus.size} unique local link(s) checked`)
process.exit(failed ? 1 : 0)
