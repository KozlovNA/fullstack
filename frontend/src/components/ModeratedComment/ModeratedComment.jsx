import { useState } from 'react'
import './ModeratedComment.css'

function ModeratedComment({ reason }) {
  const [showReason, setShowReason] = useState(false)
  return (
    <div className="moderated">
      <img src="/images/a0fdd.svg" alt="" />
      <span className="moderated__text">
        Комментарий скрыт AI-модерацией: {reason}
      </span>
      <button
        className="moderated__why"
        type="button"
        onClick={() => setShowReason(!showReason)}
      >
        Почему?
      </button>
      {showReason && <p>Сообщение отмечено модерацией: {reason}.</p>}
    </div>
  )
}

export default ModeratedComment
