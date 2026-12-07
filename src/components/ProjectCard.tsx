// One expandable row in a glass list: title, meta and place on the button, the details in a panel.
// Work shows a project with it; Experience reuses it for each role. Styles live in Rows.css.
// The panel opens on a Motion spring to its real height ('auto'), then hides when closed so its
// text leaves the tab order and the screen reader.
import { motion, useReducedMotion } from 'motion/react'
import { springPanel } from '../motion'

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
  const still = useReducedMotion()
  const transition = still ? { duration: 0 } : springPanel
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
        <span className="row-place">
          <i className="row-dot" aria-hidden="true" />
          {where}
        </span>
        <span className="row-sign" aria-hidden="true" />
      </button>
      <motion.div
        className="row-panel"
        id={panelId}
        role="region"
        aria-labelledby={rowId}
        initial={false}
        animate={
          open ? { height: 'auto', visibility: 'visible' } : { height: 0, transitionEnd: { visibility: 'hidden' } }
        }
        transition={transition}
      >
        <motion.div
          className="row-sheet"
          initial={false}
          animate={open ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: -6, filter: 'blur(4px)' }}
          transition={still ? { duration: 0 } : { ...springPanel, visualDuration: open ? 0.36 : 0.2 }}
        >
          {desc && <p className="row-desc">{desc}</p>}
          {points.length > 0 && (
            <ul className="row-points">
              {points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
          {stack.length > 0 && <p className="row-stack label">{stack.join(' · ')}</p>}
        </motion.div>
      </motion.div>
    </li>
  )
}
