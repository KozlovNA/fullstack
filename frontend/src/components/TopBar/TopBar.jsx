import { Link } from 'react-router-dom'
import Avatar from '../Avatar/Avatar'
import './TopBar.css'

const WAVE_HEIGHTS = [6, 12, 8, 14, 7]

function TopBar({
  bookTitle,
  author,
  chapterNumber,
  chapterTitle,
  percent,
  minutesLeft,
  currentUser,
  bookId,
  largeText,
  onTextSize,
  showPlayer,
  onListen,
}) {
  return (
    <header className="topbar">
      <div className="topbar__left">
        <Link
          className="topbar__back"
          to={`/books/${bookId}`}
          aria-label="Вернуться к книге"
        >
          &lt;
        </Link>
        <Link className="topbar__logo" to="/">
          <span className="topbar__logo-mark">R</span>
          <span className="topbar__logo-text">ReadForAll</span>
        </Link>
        <div className="topbar__divider" />
        <div className="topbar__book">
          <div className="topbar__book-title">{bookTitle}</div>
          <div className="topbar__book-sub">
            {author} &middot; Глава {chapterNumber}. {chapterTitle}
          </div>
        </div>
      </div>

      <div className="topbar__right">
        <span className="topbar__stats">
          {percent}% главы &middot; ~{minutesLeft} мин
        </span>
        <Link className="topbar__btn" to={`/books/${bookId}#chapters`}>
          Оглавление
        </Link>
        <button
          className="topbar__btn"
          type="button"
          aria-label="Увеличить шрифт"
          aria-pressed={largeText}
          onClick={onTextSize}
        >
          Aa
        </button>
        <button
          className="topbar__btn topbar__btn--listen"
          type="button"
          aria-pressed={showPlayer}
          onClick={onListen}
        >
          <span className="topbar__wave">
            {WAVE_HEIGHTS.map((h, i) => (
              <span
                key={i}
                className="topbar__wave-bar"
                style={{ height: h }}
              />
            ))}
          </span>
          Слушать
        </button>
        <Link to="/profile" aria-label="Личный кабинет">
          <Avatar
            name={currentUser.name}
            color={currentUser.avatarColor}
            size={36}
          />
        </Link>
      </div>
    </header>
  )
}

export default TopBar
