import { Fragment } from 'react'

// Text split for scroll motion (reveal.js): words, and in Latin script also letters, each in its own
// span. Arabic is split by word only, so its letters stay joined. Screen readers get the whole text
// from aria-label (titles) or a hidden copy (paragraphs); the pieces are hidden from them.
const ARABIC = /[\u0600-\u06FF]/

export function SplitWords({ text }) {
  const words = text.split(' ')
  return (
    <>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        // the space sits between the spans: inside an inline-block word it would be trimmed away
        // biome-ignore lint/suspicious/noArrayIndexKey: the words of a fixed string, never reordered
        <Fragment key={i}>
          <span className="split-word" style={{ '--i': i }} aria-hidden="true">
            {w}
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  )
}

export function SplitLetters({ text }) {
  const letters = !ARABIC.test(text)
  return text.split(' ').map((w, i, all) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the words of a fixed string, never reordered
    <span key={i} aria-hidden="true">
      <span className="split-mask">
        {letters ? (
          [...w].map((ch, j) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the letters of a fixed word
            <span key={j} className="split-unit">
              {ch}
            </span>
          ))
        ) : (
          <span className="split-unit">{w}</span>
        )}
      </span>
      {i < all.length - 1 ? ' ' : ''}
    </span>
  ))
}
