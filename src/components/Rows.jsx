import { DirectionProvider } from '@base-ui/react/direction-provider'
import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { projects } from '@/data/projects'
import { springDrop } from '../motion'
import { useReveal } from '../reveal'
import ProjectCard from './ProjectCard'
import SectionHead from './SectionHead'
import './Rows.css'

const placeName = (c, place) => (place ? c.places[place] || place : c.remote)

// Expandable rows, one open at a time. Hovering or focusing a row lights its place on the map;
// when the pointer leaves, the open row's place stays lit.
// The rows rise in one after another as they scroll into view (reveal.js).
function RowList({ kind, rows, active, onActive }) {
  const [open, setOpen] = useState(-1)
  const listRef = useRef(null)
  useReveal(listRef, rows.length)
  const resting = (o) => (o >= 0 ? rows[o].place || null : null)

  const toggle = (i) => {
    const next = open === i ? -1 : i
    setOpen(next)
    onActive?.(resting(next))
  }
  const enter = (r) => {
    if (r.place) onActive?.(r.place)
  }
  const leave = (r) => {
    if (r.place) onActive?.(resting(open))
  }

  return (
    <ul ref={listRef} className={`rows rows--${kind} glass`}>
      {rows.map((r, i) => (
        <ProjectCard
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed content rows, never reordered; the index is also the anchor id
          key={`${kind}-${i}`}
          id={`${kind}-${i}`}
          card={r}
          open={open === i}
          lit={!!r.place && active === r.place}
          onToggle={() => toggle(i)}
          onEnter={() => enter(r)}
          onLeave={() => leave(r)}
        />
      ))}
    </ul>
  )
}

const KINDS = ['all', 'product', 'engineering', 'community']

// shadcn ToggleGroup (Base UI): one Tab stop, arrow keys move between options,
// Space/Enter picks one, and each option reports aria-pressed.
// A glass droplet sits under the pressed option. Motion's layoutId moves the one droplet from
// option to option on a spring, so it follows wrapping and both text directions with no maths.
function WorkFilter({ c, value, onChange }) {
  const f = c.workFilter
  const latin = c.dir !== 'rtl'
  return (
    <DirectionProvider direction={c.dir}>
      <MotionConfig reducedMotion="user">
        <div className="work-filter glass-chip">
          <ToggleGroup
            aria-label={f.label}
            size="sm"
            value={[value]}
            // Clicking the pressed option would empty the group; keep one option always on.
            onValueChange={(v) => onChange(v[0] ?? value)}
            className="flex-wrap gap-0"
          >
            {KINDS.map((k) => (
              <ToggleGroupItem
                key={k}
                value={k}
                className={`work-filter-item text-muted-foreground aria-pressed:text-foreground ${latin ? 'text-xs tracking-wider uppercase' : 'text-sm'}`}
              >
                {k === value && (
                  <motion.span
                    layoutId="work-filter-drop"
                    className="work-filter-drop"
                    aria-hidden="true"
                    transition={springDrop}
                  />
                )}
                <span className="work-filter-text">{f[k]}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </MotionConfig>
    </DirectionProvider>
  )
}

// Projects come from the typed data file in the repo, so they ship with the page: no fetch, no loading state.
export function Work({ c, lang, active, onActive }) {
  const f = c.workFilter
  const [kind, setKind] = useState('all')
  // The picked tab lives in the link (?kind=product#work), so a filtered list can be shared.
  // Read after mount, not in useState: the server renders "all", and hydration must match it.
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get('kind')
    if (KINDS.includes(k)) setKind(k)
  }, [])
  const pick = (k) => {
    setKind(k)
    const url = new URL(window.location.href)
    if (k === 'all') url.searchParams.delete('kind')
    else url.searchParams.set('kind', k)
    url.hash = 'work'
    // replace, not push: each click is not a new step for the Back button
    window.history.replaceState(null, '', url)
  }
  const rows = (projects[lang] ?? projects.en)
    .filter((w) => kind === 'all' || w.kind === kind)
    .map((w) => ({
      place: w.place,
      title: w.title,
      meta: w.meta,
      where: placeName(c, w.place),
      desc: w.desc,
      points: w.points,
      stack: w.stack,
    }))
  return (
    <section className="sec" id="work" aria-labelledby="work-title">
      <SectionHead title={c.workTitle} id="work-title" />
      <div className="sec-body">
        <WorkFilter c={c} value={kind} onChange={pick} />
        <p className="sr-only" aria-live="polite">{`${f.shown} ${rows.length}`}</p>
        {rows.length === 0 ? (
          <div className="rows-state glass">
            <p>{f.empty}</p>
          </div>
        ) : (
          // keyed by filter so the open row resets when the list changes
          <RowList key={kind} kind="work" rows={rows} active={active} onActive={onActive} />
        )}
      </div>
    </section>
  )
}

export function Experience({ c, active, onActive }) {
  const rows = c.exp.map((e) => ({
    place: e.place,
    title: e.r,
    meta: e.o,
    where: e.w,
    points: e.points,
    stack: e.stack,
  }))
  return (
    <section className="sec" id="experience" aria-labelledby="experience-title">
      <SectionHead title={c.expTitle} id="experience-title" />
      <div className="sec-body">
        <RowList kind="exp" rows={rows} active={active} onActive={onActive} />
      </div>
    </section>
  )
}
