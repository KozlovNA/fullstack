import { useState } from 'react'
import Avatar from '../Avatar/Avatar'
import Tag from '../Tag/Tag'
import { plural } from '../../utils/plural'
import { timeAgo } from '../../utils/time'
import './CommentItem.css'

function CommentItem({
  comment,
  replies,
  hideSpoilers,
  currentUserId,
  votedIds,
  onVote,
  onEdit,
  onDelete,
  onReply,
  isReply,
  isBest,
}) {
  const [revealed, setRevealed] = useState(false)
  const [showAllReplies, setShowAllReplies] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState(null)

  const isOwn = comment.userId === currentUserId
  const isVoted = votedIds.includes(comment.id)
  const isHiddenSpoiler = comment.isSpoiler && hideSpoilers && !revealed

  const sortedReplies = [...replies].sort((a, b) => b.votes - a.votes)
  const bestId = comment.isQuestion && sortedReplies.length > 0 ? sortedReplies[0].id : null
  const visibleReplies = showAllReplies
    ? sortedReplies
    : sortedReplies.filter((r, index) => index === 0 || r.userId === currentUserId)
  const hiddenCount = sortedReplies.length - visibleReplies.length

  async function runAction(action) {
    setError(null)
    setIsBusy(true)
    try {
      await action()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsBusy(false)
    }
  }

  function startEditing() {
    setDraft(comment.text)
    setIsEditing(true)
  }

  function handleSave() {
    const text = draft.trim()
    if (text === '') {
      return
    }
    runAction(async () => {
      await onEdit(comment.id, text)
      setIsEditing(false)
    })
  }

  function handleDelete() {
    if (window.confirm('Удалить комментарий?')) {
      runAction(() => onDelete(comment.id))
    }
  }

  return (
    <div className="comment">
      <Avatar name={comment.user.name} color={comment.user.avatarColor} size={isReply ? 28 : 32} />

      <div className="comment__body">
        <div className="comment__meta">
          <span className="comment__author">{comment.user.name}</span>
          <span className="comment__time">{timeAgo(comment.createdAt)}</span>
          {comment.isQuestion && <Tag variant="question" />}
          {isBest && <Tag variant="best" />}
          {comment.isSpoiler && <Tag variant="spoiler" />}
        </div>

        {isEditing ? (
          <div className="comment__edit">
            <textarea
              className="comment__edit-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
            />
            <div className="comment__actions">
              <button
                className="comment__save"
                type="button"
                onClick={handleSave}
                disabled={isBusy || draft.trim() === ''}
              >
                Сохранить
              </button>
              <button className="comment__action" type="button" onClick={() => setIsEditing(false)}>
                Отмена
              </button>
            </div>
          </div>
        ) : isHiddenSpoiler ? (
          <button className="comment__spoiler" type="button" onClick={() => setRevealed(true)}>
            Спойлер &mdash; нажмите, чтобы показать
          </button>
        ) : (
          <p className="comment__text">{comment.text}</p>
        )}

        {!isEditing && (
          <div className="comment__actions">
            <button
              className={`comment__vote ${isVoted ? 'comment__vote--active' : ''}`}
              type="button"
              onClick={() => runAction(() => onVote(comment.id))}
              disabled={isBusy}
            >
              <span className="comment__vote-icon">&#9650;</span>
              {comment.votes}
            </button>
            <button className="comment__action" type="button" onClick={() => onReply(comment)}>
              Ответить
            </button>
            {isOwn && (
              <>
                <button className="comment__action" type="button" onClick={startEditing}>
                  Изменить
                </button>
                <button
                  className="comment__action"
                  type="button"
                  onClick={handleDelete}
                  disabled={isBusy}
                >
                  Удалить
                </button>
              </>
            )}
          </div>
        )}

        {error && <p className="comment__error">{error}</p>}

        {sortedReplies.length > 0 && (
          <div className="comment__replies">
            {visibleReplies.map((r) => (
              <CommentItem
                key={r.id}
                comment={r}
                replies={[]}
                hideSpoilers={hideSpoilers}
                currentUserId={currentUserId}
                votedIds={votedIds}
                onVote={onVote}
                onEdit={onEdit}
                onDelete={onDelete}
                onReply={onReply}
                isReply
                isBest={r.id === bestId}
              />
            ))}
            {hiddenCount > 0 && (
              <button
                className="comment__more-replies"
                type="button"
                onClick={() => setShowAllReplies(true)}
              >
                Показать ещё {plural(hiddenCount, ['ответ', 'ответа', 'ответов'])}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default CommentItem
