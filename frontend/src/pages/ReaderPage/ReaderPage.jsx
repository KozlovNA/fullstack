import { useEffect, useState } from 'react'
import useFetch from '../../hooks/useFetch'
import { createComment, deleteComment, updateComment } from '../../api/api'
import TopBar from '../../components/TopBar/TopBar'
import ChapterProgress from '../../components/ChapterProgress/ChapterProgress'
import ReadingArea from '../../components/ReadingArea/ReadingArea'
import DiscussionPanel from '../../components/DiscussionPanel/DiscussionPanel'
import './ReaderPage.css'

const CHAPTER_ID = 1
const CURRENT_USER_ID = 1
const WORDS_PER_MINUTE = 180
const VOTES_KEY = 'readforall-votes'

function loadVotes() {
  try {
    return JSON.parse(localStorage.getItem(VOTES_KEY)) || []
  } catch {
    return []
  }
}

function ReaderPage() {
  const chapterRequest = useFetch(`/chapters/${CHAPTER_ID}?_expand=book`)
  const paragraphsRequest = useFetch(`/paragraphs?chapterId=${CHAPTER_ID}&_sort=order`)
  const commentsRequest = useFetch('/comments?_expand=user')
  const userRequest = useFetch(`/users/${CURRENT_USER_ID}`)

  const [selectedParagraphId, setSelectedParagraphId] = useState(null)
  const [votedIds, setVotedIds] = useState(loadVotes)

  useEffect(() => {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votedIds))
  }, [votedIds])

  const requests = [chapterRequest, paragraphsRequest, commentsRequest, userRequest]
  const failed = requests.find((r) => r.error)

  if (failed) {
    return (
      <div className="reader-page__status">
        Не удалось загрузить данные: {failed.error.message}.
        Проверьте, что запущен json-server (npm run server).
      </div>
    )
  }
  if (requests.some((r) => r.loading)) {
    return <div className="reader-page__status">Загрузка...</div>
  }

  const chapter = chapterRequest.data
  const paragraphs = paragraphsRequest.data
  const comments = commentsRequest.data
  const setComments = commentsRequest.setData
  const currentUser = userRequest.data

  const selectedParagraph = paragraphs.find((p) => p.id === selectedParagraphId)
  const paragraphComments = selectedParagraph
    ? comments.filter((c) => c.paragraphId === selectedParagraph.id)
    : []

  const commentCounts = {}
  comments.forEach((c) => {
    commentCounts[c.paragraphId] = (commentCounts[c.paragraphId] || 0) + 1
  })

  const readCount = selectedParagraph ? paragraphs.indexOf(selectedParagraph) + 1 : 0
  const percent = Math.round((readCount / paragraphs.length) * 100)
  const wordsLeft = paragraphs
    .slice(readCount)
    .reduce((sum, p) => sum + p.text.split(/\s+/).length, 0)
  const minutesLeft = Math.max(1, Math.ceil(wordsLeft / WORDS_PER_MINUTE))

  function handleSelectParagraph(id) {
    setSelectedParagraphId((prev) => (prev === id ? null : id))
  }

  async function handleCreate(data) {
    const created = await createComment({
      paragraphId: selectedParagraphId,
      userId: currentUser.id,
      votes: 0,
      moderation: null,
      createdAt: new Date().toISOString(),
      ...data,
    })
    setComments((prev) => [...prev, { ...created, user: currentUser }])
  }

  async function handleVote(id) {
    const comment = comments.find((c) => c.id === id)
    const hasVoted = votedIds.includes(id)
    const updated = await updateComment(id, { votes: comment.votes + (hasVoted ? -1 : 1) })

    setComments((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)))
    setVotedIds((prev) => (hasVoted ? prev.filter((v) => v !== id) : [...prev, id]))
  }

  async function handleEdit(id, text) {
    const updated = await updateComment(id, { text })
    setComments((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)))
  }

  async function handleDelete(id) {
    const ids = [id, ...comments.filter((c) => c.parentId === id).map((c) => c.id)]
    await Promise.all(ids.map((commentId) => deleteComment(commentId)))

    setComments((prev) => prev.filter((c) => !ids.includes(c.id)))
    setVotedIds((prev) => prev.filter((v) => !ids.includes(v)))
  }

  return (
    <div className="reader-page">
      <TopBar
        bookTitle={chapter.book.title}
        author={chapter.book.author}
        chapterNumber={chapter.number}
        chapterTitle={chapter.title}
        percent={percent}
        minutesLeft={minutesLeft}
        currentUser={currentUser}
      />
      <ChapterProgress percent={percent} />
      <div className="reader-page__body">
        <ReadingArea
          chapter={chapter}
          paragraphs={paragraphs}
          commentCounts={commentCounts}
          selectedParagraphId={selectedParagraphId}
          onSelectParagraph={handleSelectParagraph}
        />
        {selectedParagraph && (
          <DiscussionPanel
            key={selectedParagraph.id}
            paragraph={selectedParagraph}
            comments={paragraphComments}
            currentUserId={currentUser.id}
            votedIds={votedIds}
            onClose={() => setSelectedParagraphId(null)}
            onCreate={handleCreate}
            onVote={handleVote}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>
    </div>
  )
}

export default ReaderPage
