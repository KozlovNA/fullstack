import './ChapterTitle.css'

function ChapterTitle({ number, title }) {
  return (
    <div className="chapter-title">
      <div className="chapter-title__label">Глава {number}</div>
      <h1 className="chapter-title__heading">{title}</h1>
    </div>
  )
}

export default ChapterTitle
