import { Link, useOutletContext } from 'react-router-dom'
import { plural } from '../../utils/plural'
import useFetch from '../../hooks/useFetch'
import PageStatus from '../../components/PageStatus/PageStatus'
import BookCover from '../../components/BookCover/BookCover'
import BookCard from '../../components/BookCard/BookCard'
import DiscussionCard from '../../components/DiscussionCard/DiscussionCard'
import './HomePage.css'

function HomePage() {
  const { user } = useOutletContext()
  const booksRequest = useFetch('/books?_embed=comments')
  const libraryRequest = useFetch(
    `/library?userId=${user.id}&_expand=book&_expand=chapter&_sort=updatedAt&_order=desc`,
  )
  const commentsRequest = useFetch(
    '/comments?_expand=user&_expand=book&_expand=paragraph&_sort=votes&_order=desc',
  )
  const historyRequest = useFetch(`/history?userId=${user.id}&_sort=date`)
  const requests = [
    booksRequest,
    libraryRequest,
    commentsRequest,
    historyRequest,
  ]
  if (requests.some((item) => item.loading || item.error))
    return <PageStatus error={requests.some((item) => item.error)} />

  const reading = libraryRequest.data.filter(
    (item) => item.status === 'reading',
  )
  const current = reading[0]
  const discussion = commentsRequest.data
    .filter((comment) => comment.parentId === null && !comment.moderation)
    .filter(
      (comment, index, list) =>
        list.findIndex((item) => item.bookId === comment.bookId) === index,
    )
    .slice(0, 3)
  const history = historyRequest.data
  const today = new Date().toLocaleDateString('en-CA')
  const hour = new Date().getHours()
  const greeting =
    hour < 6
      ? 'Доброй ночи'
      : hour < 12
        ? 'Доброе утро'
        : hour < 18
          ? 'Добрый день'
          : 'Добрый вечер'
  const minutesToday = history.find((day) => day.date === today)?.minutes || 0

  return (
    <main className="container home-page">
      <div className="home-greeting">
        <div>
          <h1>
            {greeting}, {user.name.split(' ')[0]}
          </h1>
          <p className="muted">
            Вы читаете {plural(reading.length, ['книгу', 'книги', 'книг'])} -
            сегодня {plural(minutesToday, ['минута', 'минуты', 'минут'])} чтения
          </p>
        </div>
        <span className="streak">
          <img src="/images/5cc33.svg" alt="" />
          {history.filter((day) => day.minutes > 0).length} дней с чтением
        </span>
      </div>
      <section>
        <div className="section-heading">
          <h2>Продолжить чтение</h2>
          <Link to="/profile">Все мои книги &gt;</Link>
        </div>
        {current ? (
          <div className="continue-grid">
            <div className="card current-book">
              <Link to={`/books/${current.bookId}`}>
                <BookCover book={current.book} size="current" />
              </Link>
              <div className="current-book__info">
                <span className="badge badge--accent">Читаете сейчас</span>
                <h2>
                  <Link to={`/books/${current.bookId}`}>
                    {current.book.title}
                  </Link>
                </h2>
                <p className="muted">
                  {current.book.author} - Глава {current.chapter.number} из{' '}
                  {current.book.chapterCount} - "{current.chapter.title}"
                </p>
                <div className="progress-row">
                  <div className="progress-track">
                    <span style={{ width: `${current.percent}%` }} />
                  </div>
                  <small>{current.percent}% книги</small>
                </div>
                {current.chapter.aiRecap && (
                  <div className="recap-strip">
                    <img src="/images/a2653.svg" alt="" />
                    {current.chapter.aiRecap}
                  </div>
                )}
                <div className="actions">
                  <Link
                    className="button button--primary"
                    to={`/read/${current.chapterId}`}
                  >
                    Продолжить чтение
                  </Link>
                  <Link
                    className="button button--soft"
                    to={`/read/${current.chapterId}?listen=1`}
                  >
                    Слушать
                  </Link>
                </div>
              </div>
            </div>
            <div className="continue-side">
              {reading.slice(1, 3).map((entry) => (
                <Link
                  className="card continue-small"
                  key={entry.id}
                  to={`/read/${entry.chapterId}`}
                >
                  <BookCover book={entry.book} size="side" />
                  <div>
                    <strong>{entry.book.title}</strong>
                    <p className="muted">
                      {entry.book.author} - Глава {entry.chapter.number} из{' '}
                      {entry.book.chapterCount}
                    </p>
                    <div className="progress-row">
                      <div className="progress-track">
                        <span style={{ width: `${entry.percent}%` }} />
                      </div>
                      <small>{entry.percent}%</small>
                    </div>
                    <span className="accent">Продолжить с места остановки</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="card empty-state">
            Выберите книгу в <Link to="/catalog">каталоге</Link>, чтобы начать
            читать.
          </div>
        )}
      </section>
      <section>
        <div className="section-heading">
          <h2>Сейчас обсуждают</h2>
          <Link to="/discussions">Все обсуждения &gt;</Link>
        </div>
        <div className="discussion-grid">
          {discussion.map((comment) => (
            <DiscussionCard key={comment.id} comment={comment} />
          ))}
        </div>
      </section>
      <section>
        <div className="section-heading">
          <h2>Популярное в технической литературе</h2>
          <Link to="/catalog">Открыть каталог &gt;</Link>
        </div>
        <div className="home-books">
          {booksRequest.data
            .filter((book) => book.topic !== 'Художественная')
            .slice(0, 6)
            .map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
        </div>
      </section>
      <section className="ai-banner">
        <div>
          <h2>
            <img src="/images/56abf.svg" alt="" /> AI внутри читалки
          </h2>
          <p>
            Пересказ прошлых глав перед продолжением, озвучка книг без
            официальной аудиоверсии и модерация комментариев без токсичности и
            спойлеров.
          </p>
        </div>
        <div className="ai-banner__features">
          <span>
            <b>Что было раньше</b>
            <small>AI-пересказ глав</small>
          </span>
          <span>
            <b>AI-диктор</b>
            <small>Чтение вслух</small>
          </span>
          <span>
            <b>Модерация</b>
            <small>токсичность и спойлеры</small>
          </span>
        </div>
      </section>
    </main>
  )
}

export default HomePage
