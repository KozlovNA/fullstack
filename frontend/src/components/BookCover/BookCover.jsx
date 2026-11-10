import './BookCover.css'

const ellipses = {
  card: 'a46e8.svg',
  catalog: '5b82b.svg',
  large: '3cf1b.svg',
  current: '3df04.svg',
  side: '1df2b.svg',
  small: '9e08a.svg',
  tiny: '1ad2e.svg',
  related: 'ccb89.svg',
}

function BookCover({ book, size = 'card' }) {
  return (
    <div
      className={`book-cover book-cover--${size}`}
      style={{ backgroundColor: book.coverColor }}
      aria-hidden="true"
    >
      <img
        className="book-cover__art"
        src={`/images/${ellipses[size]}`}
        alt=""
      />
      <div className="book-cover__top">
        <span className="book-cover__line" />
        <strong>{book.title}</strong>
      </div>
      <small>{book.author}</small>
    </div>
  )
}

export default BookCover
