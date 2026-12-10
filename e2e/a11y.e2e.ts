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
    // Wait for the DOM and our fonts, not the full "load" event: the external
    // font hosts are sometimes slow and made this test time out.
    await page.goto(path, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))]))
    // Let one-off entrance animations finish, or axe measures text mid-fade.
    // Looping animations never finish, so skip them.
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY)
          .map((a) => a.finished.catch(() => {})),
      ),
    )
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations).toEqual([])
  })
}
