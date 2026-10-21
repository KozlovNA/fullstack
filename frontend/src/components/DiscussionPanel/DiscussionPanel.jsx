import { useState } from 'react'
import PanelHeader from '../PanelHeader/PanelHeader'
import QuotedParagraph from '../QuotedParagraph/QuotedParagraph'
import CommentFilters from '../CommentFilters/CommentFilters'
import CommentList from '../CommentList/CommentList'
import Composer from '../Composer/Composer'
import './DiscussionPanel.css'

function byVotes(a, b) {
  return b.votes - a.votes
}

function byNewest(a, b) {
  return new Date(b.createdAt) - new Date(a.createdAt)
}

function DiscussionPanel({
  paragraph,
  comments,
  currentUserId,
  votedIds,
  onClose,
  onCreate,
  onVote,
  onEdit,
  onDelete,
}) {
  const [filter, setFilter] = useState('popular')
  const [hideSpoilers, setHideSpoilers] = useState(true)
  const [replyTo, setReplyTo] = useState(null)

  const questionsCount = comments.filter((c) => c.isQuestion).length
  const spoilersCount = comments.filter((c) => c.isSpoiler).length

  const topLevel = comments.filter((c) => c.parentId === null)
  const filtered = filter === 'questions' ? topLevel.filter((c) => c.isQuestion) : topLevel
  const sorted = [...filtered].sort(filter === 'new' ? byNewest : byVotes)

  const repliesByParent = {}
  comments.forEach((c) => {
    if (c.parentId === null) {
      return
    }
    if (!repliesByParent[c.parentId]) {
      repliesByParent[c.parentId] = []
    }
    repliesByParent[c.parentId].push(c)
  })

  async function handleSubmit(data) {
    const parentId = replyTo ? (replyTo.parentId ?? replyTo.id) : null
    await onCreate({ ...data, parentId })
    setReplyTo(null)
    if (parentId === null) {
      setFilter('new')
    }
  }

  return (
    <div className="discussion-panel">
      <PanelHeader
        commentsCount={comments.length}
        questionsCount={questionsCount}
        spoilersCount={spoilersCount}
        onClose={onClose}
      />
      <QuotedParagraph text={paragraph.text} />
      <CommentFilters
        filter={filter}
        onFilterChange={setFilter}
        hideSpoilers={hideSpoilers}
        onHideSpoilersChange={setHideSpoilers}
      />
      <CommentList
        comments={sorted}
        emptyText={
          filter === 'questions'
            ? 'Вопросов к этому абзацу пока нет.'
            : 'Этот абзац ещё никто не обсуждал. Будьте первым!'
        }
        repliesByParent={repliesByParent}
        hideSpoilers={hideSpoilers}
        currentUserId={currentUserId}
        votedIds={votedIds}
        onVote={onVote}
        onEdit={onEdit}
        onDelete={onDelete}
        onReply={setReplyTo}
      />
      <Composer
        onSubmit={handleSubmit}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
      />
    </div>
  )
}

export default DiscussionPanel
