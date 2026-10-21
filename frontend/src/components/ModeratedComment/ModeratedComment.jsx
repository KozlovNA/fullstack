import './ModeratedComment.css'

function ModeratedComment({ reason }) {
  return (
    <div className="moderated">
      <span className="moderated__icon">&#10022;</span>
      <span className="moderated__text">Комментарий скрыт AI-модерацией: {reason}</span>
      <button className="moderated__why" type="button">Почему?</button>
    </div>
  )
}

export default ModeratedComment
