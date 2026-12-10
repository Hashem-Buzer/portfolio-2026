// Day 7: axe checks every page against WCAG 2.2 A and AA (from the course repo, day-07/tests/a11y.spec.ts).
// The page list comes from the build output, like scripts/smoke.ts, so new pages are tested without editing
// this file. With no dist/ folder it tests "/" only.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

function builtPages(dir = 'dist', prefix = '/'): string[] {
  if (!existsSync(dir)) return []
  const pages: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name === 'index.html') pages.push(prefix)
    if (entry.isDirectory() && !entry.name.startsWith('_')) {
      pages.push(...builtPages(join(dir, entry.name), `${prefix}${entry.name}/`))
    }
  }
  return pages
}

const PAGES = builtPages().sort()
if (PAGES.length === 0) PAGES.push('/')

for (const path of PAGES) {
  test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations).toEqual([])
  })
}
