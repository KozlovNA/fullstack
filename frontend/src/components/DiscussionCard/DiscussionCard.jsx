import { Link } from 'react-router-dom'
import BookCover from '../BookCover/BookCover'
import Avatar from '../Avatar/Avatar'
import MathText from '../MathText/MathText'

function DiscussionCard({ comment }) {
  return (
    <Link
      className="card discussion-card"
      to={`/read/${comment.paragraph.chapterId}?paragraph=${comment.paragraphId}`}
    >
      <div className="discussion-card__book">
        <BookCover book={comment.book} size="tiny" />
        <div>
          <strong>{comment.book.title}</strong>
          <small>Обсуждение абзаца</small>
        </div>
      </div>
      <blockquote>
        <MathText
          text={comment.paragraph.text}
          type={comment.paragraph.type}
          preview
        />
      </blockquote>
      <div className="discussion-card__comment">
        <Avatar
          name={comment.user.name}
          color={comment.user.avatarColor}
          size={26}
        />
        <div>
          <strong>{comment.user.name}</strong>
          <p>
            {comment.isSpoiler ? 'Комментарий содержит спойлер.' : comment.text}
          </p>
        </div>
      </div>
      <small className="muted">{comment.votes} полезных голосов</small>
    </Link>
  )
}

export default DiscussionCard
