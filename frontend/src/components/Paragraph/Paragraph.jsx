import CommentsBadge from '../CommentsBadge/CommentsBadge'
import MathText from '../MathText/MathText'
import './Paragraph.css'

function Paragraph({ id, text, type, commentsCount, isSelected, onSelect }) {
  return (
    <div
      id={`paragraph-${id}`}
      tabIndex={0}
      role="button"
      aria-label="Обсудить абзац"
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
      className={`paragraph ${isSelected ? 'paragraph--selected' : ''}`}
      onClick={onSelect}
    >
      {type === 'code' ? (
        <pre className="paragraph__code">{text}</pre>
      ) : (
        <p className="paragraph__text">
          <MathText text={text} type={type} />
        </p>
      )}
      <div className="paragraph__gutter">
        <CommentsBadge count={commentsCount} isSelected={isSelected} />
      </div>
    </div>
  )
}

export default Paragraph
