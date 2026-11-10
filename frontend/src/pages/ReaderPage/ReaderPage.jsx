import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import useFetch from '../../hooks/useFetch'
import {
  CURRENT_USER_ID,
  request,
  saveRecord,
  saveReadingProgress,
  removeRecord,
  createComment,
  deleteComment,
  updateComment,
} from '../../api/api'
import TopBar from '../../components/TopBar/TopBar'
import ChapterProgress from '../../components/ChapterProgress/ChapterProgress'
import ReadingArea from '../../components/ReadingArea/ReadingArea'
import DiscussionPanel from '../../components/DiscussionPanel/DiscussionPanel'
import PageStatus from '../../components/PageStatus/PageStatus'
import './ReaderPage.css'

function ReaderPage() {
  const { chapterId } = useParams()
  const chapterRequest = useFetch(`/chapters/${chapterId}?_expand=book`)
  const paragraphsRequest = useFetch(
    `/paragraphs?chapterId=${chapterId}&_sort=order`,
  )
  const commentsRequest = useFetch('/comments?_expand=user')
  const userRequest = useFetch(`/users/${CURRENT_USER_ID}`)
  const libraryRequest = useFetch(`/library?userId=${CURRENT_USER_ID}`)
  const bookmarksRequest = useFetch(`/bookmarks?userId=${CURRENT_USER_ID}`)
  const chaptersRequest = useFetch('/chapters?_sort=number')
  const requests = [
    chapterRequest,
    paragraphsRequest,
    commentsRequest,
    userRequest,
    libraryRequest,
    bookmarksRequest,
    chaptersRequest,
  ]
  if (requests.some((item) => item.loading || item.error))
    return <PageStatus error={requests.some((item) => item.error)} />
  if (!paragraphsRequest.data.length)
    return <PageStatus empty="Текст этой главы пока недоступен." />

  return (
    <ReaderContent
      key={chapterRequest.data.id}
      chapter={chapterRequest.data}
      paragraphs={paragraphsRequest.data}
      commentsRequest={commentsRequest}
      currentUser={userRequest.data}
      library={libraryRequest.data}
      bookmarksRequest={bookmarksRequest}
      chapters={chaptersRequest.data.filter(
        (chapter) => chapter.bookId === chapterRequest.data.bookId,
      )}
    />
  )
}

function ReaderContent({
  chapter,
  paragraphs,
  commentsRequest,
  currentUser,
  library,
  bookmarksRequest,
  chapters,
}) {
  const [searchParams] = useSearchParams()
  const [entry, setEntry] = useState(
    library.find((item) => item.bookId === chapter.bookId),
  )
  const [initialParagraph] = useState(() => {
    const id =
      Number(searchParams.get('paragraph')) ||
      (entry?.chapterId === chapter.id ? entry.paragraphId : null)
    return paragraphs.find((paragraph) => paragraph.id === id)?.id || null
  })
  const [readingId, setReadingId] = useState(
    initialParagraph || paragraphs[0].id,
  )
  const [selectedId, setSelectedId] = useState(
    initialParagraph || paragraphs[0].id,
  )
  const [panelOpen, setPanelOpen] = useState(searchParams.has('paragraph'))
  const [largeText, setLargeText] = useState(false)
  const [showPlayer, setShowPlayer] = useState(searchParams.get('listen') === '1')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [progressError, setProgressError] = useState('')
  const [votedIds, setVotedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('readforall-votes')) || []
    } catch {
      return []
    }
  })
  const comments = commentsRequest.data
  const setComments = commentsRequest.setData
  const selectedParagraph = paragraphs.find(
    (paragraph) => paragraph.id === selectedId,
  )
  const readingIndex = paragraphs.findIndex(
    (paragraph) => paragraph.id === readingId,
  )
  const percent = Math.floor(((readingIndex + 1) / paragraphs.length) * 100)
  const minutesLeft = Math.max(
    1,
    Math.ceil(
      paragraphs
        .slice(readingIndex)
        .reduce(
          (sum, paragraph) => sum + paragraph.text.split(/\s+/).length,
          0,
        ) / 180,
    ),
  )
  const bookmarkParagraphId = panelOpen ? selectedId : readingId
  const bookmark = bookmarksRequest.data.find(
    (item) => item.paragraphId === bookmarkParagraphId,
  )
  const previous = chapters.find((item) => item.number === chapter.number - 1)
  const next = chapters.find((item) => item.number === chapter.number + 1)
  const commentCounts = {}
  comments.forEach((comment) => {
    commentCounts[comment.paragraphId] =
      (commentCounts[comment.paragraphId] || 0) + 1
  })

  useEffect(() => {
    localStorage.setItem('readforall-votes', JSON.stringify(votedIds))
  }, [votedIds])

  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const date = new Date().toLocaleDateString('en-CA')
        const days = await request(
          `/history?userId=${currentUser.id}&date=${date}`,
        )
        if (days.length)
          await saveRecord(`/history/${days[0].id}`, 'PATCH', {
            minutes: days[0].minutes + 1,
          })
        else
          await saveRecord('/history', 'POST', {
            userId: currentUser.id,
            date,
            minutes: 1,
          })
      } catch {
        setMessage('Не удалось сохранить время чтения. Попробуйте позже.')
      }
    }, 60000)
    return () => clearInterval(timer)
  }, [currentUser.id])

  useEffect(() => {
    let active = true
    const bookPercent = Math.floor(
      ((chapter.number - 1 + (readingIndex + 1) / paragraphs.length) /
        chapters.length) *
        100,
    )
    saveReadingProgress({
      userId: currentUser.id,
      bookId: chapter.bookId,
      chapterId: chapter.id,
      paragraphId: readingId,
      percent: bookPercent,
    })
      .then((saved) => {
        if (active) {
          setEntry(saved)
          setProgressError('')
        }
      })
      .catch(() => {
        if (active)
          setProgressError(
            'Не удалось сохранить место в книге. Проверьте соединение.',
          )
      })
    return () => {
      active = false
    }
  }, [
    readingId,
    readingIndex,
    chapter.id,
    chapter.bookId,
    chapter.number,
    paragraphs.length,
    chapters.length,
    currentUser.id,
  ])

  function handleSelect(id) {
    setSelectedId(id)
    setPanelOpen(true)
  }

  function handleNarration(id) {
    setReadingId(id)
    if (currentUser.settings.autoScroll)
      document
        .getElementById(`paragraph-${id}`)
        ?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  async function toggleBookmark() {
    setSaving(true)
    setMessage('')
    try {
      if (bookmark) {
        await removeRecord(`/bookmarks/${bookmark.id}`)
        bookmarksRequest.setData((items) =>
          items.filter((item) => item.id !== bookmark.id),
        )
      } else {
        const created = await saveRecord('/bookmarks', 'POST', {
          userId: currentUser.id,
          bookId: chapter.bookId,
          chapterId: chapter.id,
          paragraphId: bookmarkParagraphId,
          createdAt: new Date().toISOString(),
        })
        bookmarksRequest.setData((items) => [...items, created])
      }
    } catch {
      setMessage('Не удалось изменить закладку. Попробуйте еще раз.')
    } finally {
      setSaving(false)
    }
  }

  async function handleCreate(data) {
    const created = await createComment({
      bookId: chapter.bookId,
      paragraphId: selectedId,
      userId: currentUser.id,
      votes: 0,
      moderation: null,
      createdAt: new Date().toISOString(),
      ...data,
    })
    setComments((items) => [...items, { ...created, user: currentUser }])
  }

  async function handleVote(id) {
    const comment = comments.find((item) => item.id === id)
    const hasVoted = votedIds.includes(id)
    const updated = await updateComment(id, {
      votes: comment.votes + (hasVoted ? -1 : 1),
    })
    setComments((items) =>
      items.map((item) => (item.id === id ? { ...item, ...updated } : item)),
    )
    setVotedIds((ids) =>
      hasVoted ? ids.filter((value) => value !== id) : [...ids, id],
    )
  }

  async function handleEdit(id, text) {
    const updated = await updateComment(id, { text })
    setComments((items) =>
      items.map((item) => (item.id === id ? { ...item, ...updated } : item)),
    )
  }

  async function handleDelete(id) {
    const ids = [
      id,
      ...comments.filter((item) => item.parentId === id).map((item) => item.id),
    ]
    await Promise.all(ids.map((commentId) => deleteComment(commentId)))
    setComments((items) => items.filter((item) => !ids.includes(item.id)))
    setVotedIds((items) => items.filter((item) => !ids.includes(item)))
  }

  return (
    <div className={`reader-page ${largeText ? 'reader-page--large' : ''}`}>
      <TopBar
        bookId={chapter.bookId}
        bookTitle={chapter.book.title}
        author={chapter.book.author}
        chapterNumber={chapter.number}
        chapterTitle={chapter.title}
        percent={percent}
        minutesLeft={minutesLeft}
        currentUser={currentUser}
        largeText={largeText}
        onTextSize={() => setLargeText(!largeText)}
        showPlayer={showPlayer}
        onListen={() => setShowPlayer(!showPlayer)}
      />
      <ChapterProgress percent={percent} />
      <div className="reader-page__body">
        <ReadingArea
          chapter={chapter}
          paragraphs={paragraphs}
          commentCounts={commentCounts}
          selectedParagraphId={panelOpen ? selectedId : readingId}
          initialParagraphId={initialParagraph}
          readingParagraphId={readingId}
          onReadParagraph={setReadingId}
          onSelectParagraph={handleSelect}
          showRecap={currentUser.settings.recap}
          showPlayer={showPlayer}
          settings={currentUser.settings}
          onNarration={handleNarration}
        >
          <div className="reader-actions">
            <button
              className="button"
              onClick={toggleBookmark}
              disabled={saving}
            >
              {bookmark ? 'Убрать закладку' : 'В закладки'}
            </button>
            <span className="muted">
              {progressError
                ? ''
                : entry?.paragraphId === readingId &&
                    entry?.chapterId === chapter.id
                  ? 'Место сохранено'
                  : 'Сохранение...'}
            </span>
          </div>
          {(message || progressError) && (
            <p className="form-message" role="alert">
              {message || progressError}
            </p>
          )}
          <nav className="chapter-navigation">
            {previous && (
              <Link to={`/read/${previous.id}`}>&lt; Предыдущая глава</Link>
            )}
            <Link to={`/books/${chapter.bookId}#chapters`}>Оглавление</Link>
            {next && <Link to={`/read/${next.id}`}>Следующая глава &gt;</Link>}
          </nav>
        </ReadingArea>
        {panelOpen && (
          <DiscussionPanel
            key={selectedId}
            paragraph={selectedParagraph}
            comments={comments.filter(
              (comment) => comment.paragraphId === selectedId,
            )}
            currentUserId={currentUser.id}
            votedIds={votedIds}
            defaultHideSpoilers={currentUser.settings.hideSpoilers}
            onClose={() => setPanelOpen(false)}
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
