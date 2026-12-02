// One expandable row in a glass list: title, meta and place on the button, the details in a panel.
// Work shows a project with it; Experience reuses it for each role. Styles live in Rows.css.

export interface CardData {
  title: string
  meta: string
  /** Place name already translated, or the "Remote" label. */
  where: string
  desc?: string
  points?: string[]
  stack?: string[]
}

interface Props {
  /** Unique per list, used for the button and panel ids. */
  id: string
  card: CardData
  open: boolean
  /** Its place is lit on the map. */
  lit: boolean
  onToggle: () => void
  onEnter: () => void
  onLeave: () => void
}

export default function ProjectCard({ id, card, open, lit, onToggle, onEnter, onLeave }: Props) {
  const rowId = `${id}-row`
  const panelId = `${id}-panel`
  const { title, meta, where, desc, points = [], stack = [] } = card
  return (
    <li className={`row${open ? ' is-open' : ''}${lit ? ' is-lit' : ''}`}>
      <button
        type="button"
        id={rowId}
        className="row-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onFocus={onEnter}
        onBlur={onLeave}
      >
        <span className="row-title">{title}</span>
        <span className="row-meta">{meta}</span>
        <span className="row-place"><i className="row-dot" aria-hidden="true" />{where}</span>
        <span className="row-sign" aria-hidden="true" />
      </button>
      <div className="row-panel" id={panelId} role="region" aria-labelledby={rowId}>
        <div className="row-panel-inner">
          <div className="row-sheet">
            {desc && <p className="row-desc">{desc}</p>}
            {points.length > 0 && (
              <ul className="row-points">
                {points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            )}
            {stack.length > 0 && <p className="row-stack label">{stack.join(' · ')}</p>}
          </div>
        </div>
      </div>
    </li>
  )
}
