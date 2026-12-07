// Data checks for the résumé-by-need pages: every role must point at real experience, projects
// and recognition, read the same in both languages, and keep the wording rules the owner set.
import { describe, expect, test } from 'bun:test'
import { content } from '../content'
import { projects } from './projects'
import { roles } from './roles'

const langs = ['en', 'ar'] as const
const expIds = content.en.exp.map((e: { id: string }) => e.id)
const recognitionCount = content.en.bg[1].items.length

describe('content and projects line up across languages', () => {
  test('experience ids match in English and Arabic, in order', () => {
    expect(content.ar.exp.map((e: { id: string }) => e.id)).toEqual(expIds)
    expect(new Set(expIds).size).toBe(expIds.length)
  })
  test('projects have the same count in both languages', () => {
    expect(projects.ar.length).toBe(projects.en.length)
  })
  test('background groups have the same item counts', () => {
    content.en.bg.forEach((g: { items: string[] }, i: number) => {
      expect(content.ar.bg[i].items.length).toBe(g.items.length)
    })
  })
})

// owner's rule: AI-assisted development is new work only; past jobs were built without it
describe('AI-assisted is never credited to past jobs', () => {
  const aiTool = /claude|ai-assisted|copilot|chatgpt|بمساعدة الذكاء/i
  for (const l of langs) {
    test(`${l}: no experience entry or project mentions AI-assisted tooling`, () => {
      for (const e of content[l].exp) {
        expect([e.r, e.o, ...e.points, ...(e.stack ?? [])].join(' ')).not.toMatch(aiTool)
      }
      for (const p of projects[l]) expect([p.title, p.desc, ...(p.points ?? [])].join(' ')).not.toMatch(aiTool)
    })
  }
  test('summaries that mention it say it is new or current', () => {
    for (const r of roles) {
      if (/AI-assisted/.test(r.summary.en)) expect(r.summary.en).toMatch(/\b(now|new)\b/i)
      if (/بمساعدة الذكاء/.test(r.summary.ar)) expect(r.summary.ar).toMatch(/الآن|الجديدة/)
    }
  })
})

describe('roles', () => {
  test('slugs are unique and URL safe', () => {
    const slugs = roles.map((r) => r.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  test('titles are unique in each language', () => {
    for (const l of langs) {
      const t = roles.map((r) => r.title[l])
      expect(new Set(t).size).toBe(t.length)
    }
  })

  // owner's rule: full-stack covers frontend, so no role is titled frontend
  test('no frontend-only title', () => {
    for (const r of roles) {
      expect(r.title.en).not.toMatch(/front-?end/i)
      expect(r.title.ar).not.toMatch(/واجهات/)
    }
  })

  for (const r of roles) {
    describe(r.slug, () => {
      test('experience ids exist, no repeats, four at most', () => {
        expect(r.exp.length).toBeGreaterThan(0)
        expect(r.exp.length).toBeLessThanOrEqual(4)
        expect(new Set(r.exp).size).toBe(r.exp.length)
        for (const id of r.exp) expect(expIds).toContain(id)
      })

      test('projects exist by English title', () => {
        expect(r.projects.length).toBeGreaterThan(0)
        for (const p of r.projects) expect(projects.en.map((x) => x.title)).toContain(p)
      })

      test('recognition indexes exist, no repeats', () => {
        expect(new Set(r.recognition).size).toBe(r.recognition.length)
        for (const i of r.recognition) {
          expect(i).toBeGreaterThanOrEqual(0)
          expect(i).toBeLessThan(recognitionCount)
        }
      })

      test('both languages are filled in and the skill lists match', () => {
        for (const l of langs) {
          expect(r.title[l].trim()).not.toBe('')
          expect(r.summary[l].trim()).not.toBe('')
          expect(r.skills[l].length).toBeGreaterThan(0)
        }
        expect(r.skills.ar.length).toBe(r.skills.en.length)
      })

      test('the Arabic text uses Arabic commas and has no Latin-only sentences', () => {
        expect(r.summary.ar).not.toMatch(/[؀-ۿ], /)
        expect(r.summary.ar).toMatch(/[؀-ۿ]/)
      })

      // owner's rule: development is described as AI-assisted, not raw programming
      test('development skills are AI-assisted', () => {
        const dev = r.skills.en.some((s) => /angular|react|nestjs|typescript|full-stack/i.test(s))
        if (dev || /engineer/i.test(r.title.en)) {
          expect(r.skills.en.join(' ')).toMatch(/AI-assisted development/)
          expect(r.skills.ar.join(' ')).toMatch(/بمساعدة الذكاء الاصطناعي/)
        }
      })

      test('every tool named in skills is one the background lists', () => {
        const tools = content.en.bg[2].items.join(', ')
        const named = [
          'React',
          'Angular',
          'TypeScript',
          'Node.js',
          'NestJS',
          'PostgreSQL',
          'Firebase',
          'Three.js',
          'Claude Code',
          'Jira',
          'Bitrix24',
          'Scrum',
          'Git',
          'Vue',
          'Python',
          'Docker',
          'AWS',
        ]
        for (const s of r.skills.en) for (const t of named) if (s.includes(t)) expect(tools).toContain(t)
      })
    })
  }
})
