import { useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import useFetch from '../../hooks/useFetch'
import { saveRecord, removeRecord } from '../../api/api'
import PageStatus from '../../components/PageStatus/PageStatus'
import BookCover from '../../components/BookCover/BookCover'
import MathText from '../../components/MathText/MathText'
import './BookPage.css'

function BookPage() {
  const { bookId } = useParams()
  const { user } = useOutletContext()
  const bookRequest = useFetch(`/books/${bookId}`)
  const chaptersRequest = useFetch(`/chapters?bookId=${bookId}&_sort=number`)
  const commentsRequest = useFetch(
    `/comments?bookId=${bookId}&_expand=user&_expand=paragraph&_sort=votes&_order=desc`,
  )
  const libraryRequest = useFetch(`/library?userId=${user.id}&bookId=${bookId}`)
  const relatedRequest = useFetch('/books')
  const [expanded, setExpanded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const requests = [
    bookRequest,
    chaptersRequest,
    commentsRequest,
    libraryRequest,
    relatedRequest,
  ]
  if (requests.some((item) => item.loading || item.error))
    return <PageStatus error={requests.some((item) => item.error)} />

  const book = bookRequest.data
  const chapters = chaptersRequest.data
  const comments = commentsRequest.data
  const entry = libraryRequest.data[0]
  const currentChapter =
    chapters.find((chapter) => chapter.id === entry?.chapterId) || chapters[0]
  const related = relatedRequest.data
    .filter((item) => item.id !== book.id && item.topic === book.topic)
    .slice(0, 3)
  const discussions = comments
    .filter((comment) => !comment.moderation && comment.parentId === null)
    .filter(
      (comment, index, list) =>
        list.findIndex((item) => item.paragraphId === comment.paragraphId) ===
        index,
    )
    .slice(0, 3)

  async function toggleLibrary() {
    setSaving(true)
    setMessage('')
    try {
      if (entry) {
        await removeRecord(`/library/${entry.id}`)
        libraryRequest.setData([])
      } else {
        const created = await saveRecord('/library', 'POST', {
          userId: user.id,
          bookId: book.id,
          chapterId: currentChapter.id,
          percent: 0,
          status: 'reading',
          updatedAt: new Date().toISOString(),
        })
        libraryRequest.setData([created])
      }
    } catch {
      setMessage('Не удалось обновить список книг. Попробуйте еще раз.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="container book-page">
      <div className="breadcrumbs">
        <Link to="/catalog">Каталог</Link>
        <span>/</span>
        <Link to={`/catalog?q=${encodeURIComponent(book.topic)}`}>
          {book.topic}
        </Link>
        <span>/</span>
        <span>{book.title}</span>
      </div>
      <section className="book-intro">
        <div>
          <BookCover book={book} size="large" />
          <div className="book-download">
            <a href={book.fileUrl} download>
              Скачать книгу
            </a>
          </div>
        </div>
        <div className="book-details">
          <div className="tags">
            <span className="badge badge--accent">{book.topic}</span>
            <span className="badge">{book.level}</span>
            {book.audioType && (
              <span className="badge badge--ai">
                {book.audioType === 'ai' ? 'AI-озвучка' : 'Аудиокнига'}
              </span>
            )}
          </div>
          <h1>{book.title}</h1>
          <p className="book-author">
            {book.author} - {book.year} - {book.pages} страниц -{' '}
            {chapters.length} глав
          </p>
          <div className="book-stats">
            <div>
              <strong>
                <img src="/images/e3391.svg" alt="Рейтинг" />
                {book.rating}
              </strong>
              <small>рейтинг - {book.ratingCount} оценок</small>
            </div>
            <div>
              <strong>{book.readers.toLocaleString('ru-RU')}</strong>
              <small>читателей</small>
            </div>
            <div>
              <strong>{comments.length}</strong>
              <small>комментариев к абзацам</small>
            </div>
            <div>
              <strong>~{book.readingHours} ч</strong>
              <small>чтения - {book.language}</small>
            </div>
          </div>
          <p className="book-description">{book.description}</p>
          {currentChapter && (
            <div className="actions">
              <Link
                className="button button--primary"
                to={`/read/${currentChapter.id}`}
              >
                {entry ? 'Продолжить чтение' : 'Начать читать'}
              </Link>
              {book.audioType && (
                <Link
                  className="button button--soft"
                  to={`/read/${currentChapter.id}?listen=1`}
                >
                  Слушать с AI-диктором
                </Link>
              )}
              <button
                className="button"
                disabled={saving}
                onClick={toggleLibrary}
              >
                {entry ? 'Убрать из моих книг' : '+ В мои книги'}
              </button>
            </div>
          )}
          {message && (
            <p className="form-message" role="alert">
              {message}
            </p>
          )}
          {book.audioType && (
            <p className="book-note">
              <img src="/images/a2653.svg" alt="" />
              Книгу можно слушать в читалке. Скорость озвучки - до 2x.
            </p>
          )}
        </div>
      </section>
      <div className="book-bottom">
        <section className="card toc" id="chapters">
          <div className="section-heading">
            <h2>Оглавление</h2>
            <span className="muted">Глав: {chapters.length}</span>
          </div>
          {(expanded ? chapters : chapters.slice(0, 7)).map((chapter) => (
            <Link
              className={`toc-row ${entry?.chapterId === chapter.id ? 'toc-row--current' : ''}`}
              key={chapter.id}
              to={`/read/${chapter.id}`}
            >
              <span className="toc-number">
                {entry && chapter.number < currentChapter.number ? (
                  <img src="/images/19455.svg" alt="Прочитано" />
                ) : entry?.chapterId === chapter.id ? (
                  <img src="/images/69098.svg" alt="Читаете" />
                ) : (
                  <span className="toc-unread" />
                )}
              </span>
              <span>
                <strong>
                  Глава {chapter.number}. {chapter.title}
                </strong>
                {entry?.chapterId === chapter.id && (
                  <small className="accent">
                    Вы здесь - {entry.percent}% книги
                  </small>
                )}
              </span>
              <span className="toc-comments">
                <span className="bubble" />
                {
                  comments.filter(
                    (comment) => comment.paragraph.chapterId === chapter.id,
                  ).length
                }
              </span>
            </Link>
          ))}
          {chapters.length > 7 && (
            <button
              className="text-button toc-expand"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? 'Свернуть оглавление'
                : `Показать все главы (${chapters.length})`}
            </button>
          )}
        </section>
        <aside className="book-sidebar">
          <section className="card">
            <h3>Самые обсуждаемые абзацы</h3>
            {discussions.length ? (
              discussions.map((comment) => (
                <Link
                  className="book-discussion"
                  key={comment.id}
                  to={`/read/${comment.paragraph.chapterId}?paragraph=${comment.paragraphId}`}
                >
                  <small className="accent">
                    Глава{' '}
                    {
                      chapters.find(
                        (chapter) => chapter.id === comment.paragraph.chapterId,
                      )?.number
                    }
                  </small>
                  <blockquote>
                    <MathText
                      text={comment.paragraph.text}
                      type={comment.paragraph.type}
                      preview
                    />
                  </blockquote>
                  <small className="muted">
                    {
                      comments.filter(
                        (item) => item.paragraphId === comment.paragraphId,
                      ).length
                    }{' '}
                    комментариев к абзацу
                  </small>
                </Link>
              ))
            ) : (
              <p className="muted">Здесь появятся обсуждения книги.</p>
            )}
          </section>
          <section className="card">
            <h3>Похожие книги</h3>
            {related.map((item) => (
              <Link
                className="related-book"
                key={item.id}
                to={`/books/${item.id}`}
              >
                <BookCover book={item} size="related" />
                <span>
                  <strong>{item.title}</strong>
                  <small className="muted">{item.author}</small>
                  <small className="related-rating">
                    <img src="/images/5691f.svg" alt="Рейтинг" />
                    {item.rating}
                  </small>
                </span>
              </Link>
            ))}
            {!related.length && (
              <Link to="/catalog" className="accent">
                Найти книгу в каталоге
              </Link>
            )}
          </section>
        </aside>
      </div>
    </main>
  )
}

export default BookPage
