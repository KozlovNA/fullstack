import './ChapterProgress.css'

function ChapterProgress({ percent }) {
  return (
    <div className="chapter-progress">
      <div className="chapter-progress__fill" style={{ width: percent + '%' }} />
    </div>
  )
}

export default ChapterProgress
