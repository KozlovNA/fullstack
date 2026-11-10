import { Link } from 'react-router-dom'
import BookCover from '../BookCover/BookCover'

function BookCard({ book, catalog = false }) {
  return (
    <Link
      className={`book-card ${catalog ? 'book-card--catalog' : ''}`}
      to={`/books/${book.id}`}
    >
      <BookCover book={book} size={catalog ? 'catalog' : 'card'} />
      <strong>{book.title}</strong>
      <span className="muted">{book.author}</span>
      <span className="book-card__meta">
        <img src="/images/5691f.svg" alt="Рейтинг" /> {book.rating}{' '}
        <span className="bubble" /> {book.comments.length}
      </span>
      <span className="tags">
        {book.audioType && (
          <span
            className={`badge badge--${book.audioType === 'ai' ? 'ai' : 'green'}`}
          >
            {book.audioType === 'ai' ? 'AI-озвучка' : 'Аудиокнига'}
          </span>
        )}
        {catalog && book.comments.length > 0 && (
          <span className="badge badge--accent">Обсуждают</span>
        )}
      </span>
    </Link>
  )
}

export default BookCard
