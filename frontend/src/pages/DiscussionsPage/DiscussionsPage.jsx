import useFetch from '../../hooks/useFetch'
import PageStatus from '../../components/PageStatus/PageStatus'
import DiscussionCard from '../../components/DiscussionCard/DiscussionCard'

function DiscussionsPage() {
  const { data, loading, error } = useFetch(
    '/comments?_expand=user&_expand=book&_expand=paragraph&_sort=createdAt&_order=desc',
  )
  if (loading || error) return <PageStatus error={error} />
  const comments = data.filter(
    (comment) => comment.parentId === null && !comment.moderation,
  )
  return (
    <main className="container discussions-page">
      <h1>Обсуждения</h1>
      <p className="page-subtitle">
        Вопросы и заметки читателей к абзацам книг
      </p>
      {!comments.length && (
        <p className="muted">
          Обсуждений пока нет. Откройте книгу и оставьте первый комментарий.
        </p>
      )}
      <div className="discussion-grid">
        {comments.map((comment) => (
          <DiscussionCard key={comment.id} comment={comment} />
        ))}
      </div>
    </main>
  )
}

export default DiscussionsPage
