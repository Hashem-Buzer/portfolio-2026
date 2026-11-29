// Section title column.
export default function SectionHead({ title, id }) {
  return (
    <div className="sec-head">
      <h2 className="sec-title" id={id}>{title}</h2>
    </div>
  )
}
