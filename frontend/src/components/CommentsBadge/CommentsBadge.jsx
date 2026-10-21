import './CommentsBadge.css'

function CommentsBadge({ count, isSelected }) {
  if (count === 0) {
    return null
  }

  return (
    <span className={`comments-badge ${isSelected ? 'comments-badge--active' : ''}`}>
      <span className="comments-badge__bubble" />
      {count}
    </span>
  )
}

export default CommentsBadge
