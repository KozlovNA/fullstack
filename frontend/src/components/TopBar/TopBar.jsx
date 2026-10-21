import Avatar from '../Avatar/Avatar'
import './TopBar.css'

const WAVE_HEIGHTS = [6, 12, 8, 14, 7]

function TopBar({ bookTitle, author, chapterNumber, chapterTitle, percent, minutesLeft, currentUser }) {
  return (
    <header className="topbar">
      <div className="topbar__left">
        <button className="topbar__back" type="button">&larr;</button>
        <div className="topbar__logo">
          <span className="topbar__logo-mark">R</span>
          <span className="topbar__logo-text">ReadForAll</span>
        </div>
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
        <button className="topbar__btn" type="button">Оглавление</button>
        <button className="topbar__btn" type="button">Aa</button>
        <button className="topbar__btn topbar__btn--listen" type="button">
          <span className="topbar__wave">
            {WAVE_HEIGHTS.map((h, i) => (
              <span key={i} className="topbar__wave-bar" style={{ height: h }} />
            ))}
          </span>
          Слушать
        </button>
        <Avatar name={currentUser.name} color={currentUser.avatarColor} size={36} />
      </div>
    </header>
  )
}

export default TopBar
