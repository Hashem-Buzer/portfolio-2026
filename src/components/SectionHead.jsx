import { useRef } from 'react'
import { useScrollFloat } from '../reveal'
import { SplitLetters } from './SplitText'

// Section title column. The title's letters float up into place as it scrolls in (reveal.js).
export default function SectionHead({ title, id }) {
  const ref = useRef(null)
  useScrollFloat(ref)
  return (
    <div className="sec-head">
      <h2 className="sec-title" id={id} ref={ref} aria-label={title}>
        <SplitLetters text={title} />
      </h2>
    </div>
  )
}
