import { useState } from 'react'
import SectionHead from './SectionHead'
import './Rows.css'

const placeName = (c, place) => (place ? c.places[place] || place : c.remote)

// Expandable rows, one open at a time. Hovering or focusing a row lights its place on the map;
// when the pointer leaves, the open row's place stays lit.
function RowList({ kind, rows, active, onActive }) {
  const [open, setOpen] = useState(-1)
  const resting = (o) => (o >= 0 ? rows[o].place || null : null)

  const toggle = (i) => {
    const next = open === i ? -1 : i
    setOpen(next)
    onActive?.(resting(next))
  }
  const enter = (r) => { if (r.place) onActive?.(r.place) }
  const leave = (r) => { if (r.place) onActive?.(resting(open)) }

  return (
    <ul className={`rows rows--${kind}`}>
      {rows.map((r, i) => {
        const isOpen = open === i
        const rowId = `${kind}-row-${i}`
        const panelId = `${kind}-panel-${i}`
        const lit = !!r.place && active === r.place
        return (
          <li key={rowId} className={`row${isOpen ? ' is-open' : ''}${lit ? ' is-lit' : ''}`}>
            <button
              type="button"
              id={rowId}
              className="row-btn"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(i)}
              onMouseEnter={() => enter(r)}
              onMouseLeave={() => leave(r)}
              onFocus={() => enter(r)}
              onBlur={() => leave(r)}
            >
              <span className="row-title">{r.title}</span>
              <span className="row-meta">{r.meta}</span>
              <span className="row-place"><i className="row-dot" aria-hidden="true" />{r.where}</span>
              <span className="row-sign" aria-hidden="true" />
            </button>
            <div className="row-panel" id={panelId} role="region" aria-labelledby={rowId}>
              <div className="row-panel-inner">
                <div className="row-sheet">
                  {r.desc && <p className="row-desc">{r.desc}</p>}
                  {r.points?.length > 0 && (
                    <ul className="row-points">
                      {r.points.map((p, k) => <li key={k} style={{ '--i': k }}>{p}</li>)}
                    </ul>
                  )}
                  {r.stack?.length > 0 && <p className="row-stack label">{r.stack.join(' · ')}</p>}
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function Work({ c, active, onActive }) {
  const rows = c.work.map((w) => ({
    place: w.place, title: w.t, meta: w.m, where: placeName(c, w.place),
    desc: w.d, points: w.points, stack: w.stack,
  }))
  return (
    <section className="sec" id="work">
      <SectionHead title={c.workTitle} />
      <div className="sec-body">
        <RowList kind="work" rows={rows} active={active} onActive={onActive} />
      </div>
    </section>
  )
}

export function Experience({ c, active, onActive }) {
  const rows = c.exp.map((e) => ({
    place: e.place, title: e.r, meta: e.o, where: e.w,
    points: e.points, stack: e.stack,
  }))
  return (
    <section className="sec" id="experience">
      <SectionHead title={c.expTitle} />
      <div className="sec-body">
        <RowList kind="exp" rows={rows} active={active} onActive={onActive} />
      </div>
    </section>
  )
}
