import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import Select from '../../components/Select/Select'
import useFetch from '../../hooks/useFetch'
import { removeRecord, saveRecord } from '../../api/api'
import Avatar from '../../components/Avatar/Avatar'
import BookCover from '../../components/BookCover/BookCover'
import PageStatus from '../../components/PageStatus/PageStatus'
import Switch from '../../components/Switch/Switch'
import MathText from '../../components/MathText/MathText'
import './ProfilePage.css'

function ProfilePage() {
  const { user, setUser } = useOutletContext()
  const libraryRequest = useFetch(
    `/library?userId=${user.id}&_expand=book&_expand=chapter&_sort=updatedAt&_order=desc`,
  )
  const commentsRequest = useFetch(
    `/comments?userId=${user.id}&_expand=book&_expand=paragraph&_sort=createdAt&_order=desc`,
  )
  const historyRequest = useFetch(`/history?userId=${user.id}&_sort=date`)
  const bookmarksRequest = useFetch(
    `/bookmarks?userId=${user.id}&_expand=book&_expand=paragraph&_expand=chapter`,
  )
  const [tab, setTab] = useState('reading')
  const [period, setPeriod] = useState(14)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const requests = [
    libraryRequest,
    commentsRequest,
    historyRequest,
    bookmarksRequest,
  ]
  if (requests.some((item) => item.loading || item.error))
    return <PageStatus error={requests.some((item) => item.error)} />

  const library = libraryRequest.data
  const comments = commentsRequest.data
  const history = historyRequest.data
  const bookmarks = bookmarksRequest.data
  const reading = library.filter((entry) => entry.status === 'reading')
  const finished = library.filter((entry) => entry.status === 'finished')
  const since = new Date()
  since.setDate(since.getDate() - period + 1)
  const visibleHistory = history.filter(
    (day) => day.date >= since.toLocaleDateString('en-CA'),
  )
  const maxMinutes = Math.max(60, ...visibleHistory.map((day) => day.minutes))
  const month = new Date().toLocaleDateString('en-CA').slice(0, 7)
  const hours = Math.round(
    history
      .filter((day) => day.date.startsWith(month))
      .reduce((sum, day) => sum + day.minutes, 0) / 60,
  )
  const tabs = [
    ['reading', 'Читаю сейчас', reading.length],
    ['finished', 'Прочитано', finished.length],
    ['comments', 'Мои комментарии', comments.length],
    ['bookmarks', 'Закладки', bookmarks.length],
    ['history', 'История', ''],
  ]

  async function updateUser(changes) {
    setSaving(true)
    setMessage('')
    try {
      const updated = await saveRecord(`/users/${user.id}`, 'PATCH', changes)
      setUser(updated)
      setEditing(false)
    } catch {
      setMessage('Не удалось сохранить изменения. Попробуйте еще раз.')
    } finally {
      setSaving(false)
    }
  }

  function saveProfile(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    updateUser({
      name: fields.get('name').trim(),
      handle: fields.get('handle').trim(),
      email: fields.get('email').trim(),
    })
  }

  async function removeItem(collection, id, setData) {
    setMessage('')
    try {
      await removeRecord(`/${collection}/${id}`)
      setData((items) => items.filter((item) => item.id !== id))
    } catch {
      setMessage('Не удалось удалить запись. Попробуйте еще раз.')
    }
  }

  function renderComments(items) {
    return items.length ? (
      items.map((comment) => (
        <Link
          className="profile-comment"
          key={comment.id}
          to={`/read/${comment.paragraph.chapterId}?paragraph=${comment.paragraphId}`}
        >
          <small className="accent">{comment.book.title}</small>
          <blockquote>
            <MathText
              text={comment.paragraph.text}
              type={comment.paragraph.type}
              preview
            />
          </blockquote>
          <p>{comment.text}</p>
          <small className="profile-comment__meta muted">
            <img src="/images/43941.svg" alt="" />
            {comment.votes} полезных голосов -{' '}
            {new Date(comment.createdAt).toLocaleDateString('ru-RU')}
          </small>
        </Link>
      ))
    ) : (
      <p className="muted">Вы пока не оставили комментариев.</p>
    )
  }

  return (
    <main>
      <section className="profile-header">
        <div className="container profile-header__inner">
          <Avatar name={user.name} color={user.avatarColor} size={104} />
          <div className="profile-title">
            <h1>{user.name}</h1>
            <p className="muted">
              @{user.handle} - читает с{' '}
              {new Date(user.joinedAt).toLocaleDateString('ru-RU', {
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <div className="tags">
              {user.badges.map((badge, index) => (
                <span
                  key={badge}
                  className={`badge badge--${index === 0 ? 'accent' : 'green'}`}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
          <div className="actions">
            <button className="button" onClick={() => setEditing(!editing)}>
              Редактировать профиль
            </button>
            <Link className="button" to="/login">
              Выйти
            </Link>
          </div>
        </div>
      </section>
      <div className="container profile-page">
        {editing && (
          <form className="card profile-edit" onSubmit={saveProfile}>
            <label className="field">
              Имя
              <input
                name="name"
                defaultValue={user.name}
                required
                pattern=".*\S.*"
              />
            </label>
            <label className="field">
              Никнейм
              <input
                name="handle"
                defaultValue={user.handle}
                required
                pattern="[A-Za-z0-9_]+"
              />
            </label>
            <label className="field">
              Email
              <input
                name="email"
                type="email"
                defaultValue={user.email}
                required
              />
            </label>
            <div className="actions">
              <button className="button button--primary" disabled={saving}>
                Сохранить
              </button>
              <button
                className="button"
                type="button"
                onClick={() => setEditing(false)}
              >
                Отмена
              </button>
            </div>
          </form>
        )}
        {message && (
          <p className="form-message" role="alert">
            {message}
          </p>
        )}
        <div className="profile-stats">
          {[
            [finished.length, 'книг прочитано'],
            [reading.length, 'читаю сейчас'],
            [comments.length, 'комментариев'],
            [
              comments.reduce((sum, comment) => sum + comment.votes, 0),
              'полезных голосов',
            ],
            [`${hours} ч`, 'в читалке за месяц'],
          ].map(([value, label]) => (
            <div className="card" key={label}>
              <strong>{value}</strong>
              <small className="muted">{label}</small>
            </div>
          ))}
        </div>
        <nav className="profile-tabs" aria-label="Разделы профиля">
          {tabs.map(([value, label, count]) => (
            <button
              key={value}
              className={tab === value ? 'active' : ''}
              onClick={() => setTab(value)}
            >
              {label} <small>{count}</small>
            </button>
          ))}
        </nav>
        <div className="profile-columns">
          <div className="profile-main">
            {(tab === 'reading' || tab === 'finished') && (
              <section className="card profile-library">
                {(tab === 'reading' ? reading : finished).map((entry) => (
                  <div className="library-row" key={entry.id}>
                    <Link to={`/books/${entry.bookId}`}>
                      <BookCover book={entry.book} size="small" />
                    </Link>
                    <div className="library-row__info">
                      <Link to={`/books/${entry.bookId}`}>
                        <strong>{entry.book.title}</strong>
                      </Link>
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
                    </div>
                    <div className="library-row__actions">
                      <Link
                        className="button button--primary"
                        to={`/read/${entry.chapterId}`}
                      >
                        Читать
                      </Link>
                      <button
                        className="text-button muted"
                        onClick={() =>
                          removeItem(
                            'library',
                            entry.id,
                            libraryRequest.setData,
                          )
                        }
                      >
                        Убрать
                      </button>
                    </div>
                  </div>
                ))}
                {!(tab === 'reading' ? reading : finished).length && (
                  <div className="empty-state">
                    Здесь пока нет книг.{' '}
                    <Link to="/catalog" className="accent">
                      Открыть каталог
                    </Link>
                  </div>
                )}
              </section>
            )}
            {tab === 'comments' && (
              <section className="card profile-content">
                <h2>Мои комментарии</h2>
                {renderComments(comments)}
              </section>
            )}
            {tab === 'bookmarks' && (
              <section className="card profile-content">
                <h2>Закладки</h2>
                {bookmarks.map((bookmark) => (
                  <div className="bookmark-row" key={bookmark.id}>
                    <Link
                      to={`/read/${bookmark.chapterId}?paragraph=${bookmark.paragraphId}`}
                    >
                      <strong>{bookmark.book.title}</strong>
                      <small className="muted">
                        Глава {bookmark.chapter.number}
                      </small>
                      <p>
                        <MathText
                          text={bookmark.paragraph.text}
                          type={bookmark.paragraph.type}
                          preview
                        />
                      </p>
                    </Link>
                    <button
                      className="text-button"
                      onClick={() =>
                        removeItem(
                          'bookmarks',
                          bookmark.id,
                          bookmarksRequest.setData,
                        )
                      }
                    >
                      Удалить
                    </button>
                  </div>
                ))}
                {!bookmarks.length && (
                  <p className="muted">
                    Сохраните абзац в читалке, чтобы быстро вернуться к нему.
                  </p>
                )}
              </section>
            )}
            <section className="card reading-history">
              <div className="section-heading">
                <div>
                  <h3>Время за чтением</h3>
                  <small className="muted">
                    {visibleHistory.reduce((sum, day) => sum + day.minutes, 0)}{' '}
                    минут за выбранный период
                  </small>
                </div>
                <Select
                  aria-label="Период истории"
                  value={period}
                  onChange={(event) => setPeriod(Number(event.target.value))}
                >
                  <option value={7}>Неделя</option>
                  <option value={14}>2 недели</option>
                  <option value={30}>Месяц</option>
                </Select>
              </div>
              <div className="history-chart">
                {visibleHistory.map((day) => (
                  <div
                    className="history-day"
                    key={day.id}
                    title={`${day.date}: ${day.minutes} мин`}
                  >
                    <div className="history-bar-space">
                      <span
                        style={{
                          height: `${(day.minutes / maxMinutes) * 100}%`,
                        }}
                      />
                    </div>
                    <small>{day.date.slice(8)}</small>
                  </div>
                ))}
              </div>
              {!visibleHistory.length && (
                <p className="muted">За этот период пока нет записей.</p>
              )}
              {tab === 'history' && (
                <div className="history-list">
                  {[...visibleHistory].reverse().map((day) => (
                    <div key={day.id}>
                      <span>
                        {new Date(day.date).toLocaleDateString('ru-RU')}
                      </span>
                      <span>{day.minutes} мин</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          <aside className="profile-sidebar">
            <section className="card">
              <div className="section-heading">
                <h3>Последние комментарии</h3>
                <button
                  className="text-button"
                  onClick={() => setTab('comments')}
                >
                  Все &gt;
                </button>
              </div>
              {renderComments(comments.slice(0, 2))}
            </section>
            <section className="card profile-settings">
              <h3>
                <img src="/images/1731a.svg" alt="" /> Настройки чтения
              </h3>
              <fieldset disabled={saving}>
                <Switch
                  label="Скрывать спойлеры"
                  checked={user.settings.hideSpoilers}
                  onChange={(value) =>
                    updateUser({
                      settings: { ...user.settings, hideSpoilers: value },
                    })
                  }
                />
                <Switch
                  label="AI-пересказ при продолжении"
                  checked={user.settings.recap}
                  onChange={(value) =>
                    updateUser({ settings: { ...user.settings, recap: value } })
                  }
                />
                <Switch
                  label="Прокрутка при озвучке"
                  checked={user.settings.autoScroll}
                  onChange={(value) =>
                    updateUser({
                      settings: { ...user.settings, autoScroll: value },
                    })
                  }
                />
                <label className="settings-select">
                  Скорость озвучки
                  <Select
                    aria-label="Скорость озвучки"
                    value={user.settings.speed}
                    onChange={(event) =>
                      updateUser({
                        settings: {
                          ...user.settings,
                          speed: Number(event.target.value),
                        },
                      })
                    }
                  >
                    {[0.75, 1, 1.25, 1.5, 2].map((speed) => (
                      <option key={speed} value={speed}>
                        {speed}x
                      </option>
                    ))}
                  </Select>
                </label>
              </fieldset>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default ProfilePage
