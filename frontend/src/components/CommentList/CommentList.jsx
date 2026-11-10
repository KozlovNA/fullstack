import CommentItem from '../CommentItem/CommentItem'
import ModeratedComment from '../ModeratedComment/ModeratedComment'
import './CommentList.css'

function CommentList({
  comments,
  emptyText,
  repliesByParent,
  hideSpoilers,
  currentUserId,
  votedIds,
  onVote,
  onEdit,
  onDelete,
  onReply,
  targetCommentId,
  onJumpComment,
}) {
  return (
    <div className="comment-list">
      {comments.length === 0 && (
        <p className="comment-list__empty">{emptyText}</p>
      )}
      {comments.map((c) =>
        c.moderation !== null ? (
          <ModeratedComment key={c.id} reason={c.moderation} />
        ) : (
          <CommentItem
            key={c.id}
            comment={c}
            replies={repliesByParent[c.id] || []}
            thread={[c, ...(repliesByParent[c.id] || [])]}
            hideSpoilers={hideSpoilers}
            currentUserId={currentUserId}
            votedIds={votedIds}
            onVote={onVote}
            onEdit={onEdit}
            onDelete={onDelete}
            onReply={onReply}
            targetCommentId={targetCommentId}
            onJumpComment={onJumpComment}
          />
        ),
      )}
    </div>
  )
}

export default CommentList
