import Chip from '../Chip/Chip'
import './CommentFilters.css'

const FILTERS = [
  { value: 'popular', label: 'Популярные' },
  { value: 'new', label: 'Новые' },
  { value: 'questions', label: 'Вопросы' },
]

function CommentFilters({
  filter,
  onFilterChange,
  hideSpoilers,
  onHideSpoilersChange,
}) {
  return (
    <div className="comment-filters">
      <div className="comment-filters__chips">
        {FILTERS.map((f) => (
          <Chip
            key={f.value}
            label={f.label}
            isActive={filter === f.value}
            onClick={() => onFilterChange(f.value)}
          />
        ))}
      </div>
      <div className="comment-filters__spoilers">
        <span>Без спойлеров</span>
        <button
          className={`comment-filters__switch ${hideSpoilers ? 'comment-filters__switch--on' : ''}`}
          type="button"
          role="switch"
          aria-checked={hideSpoilers}
          onClick={() => onHideSpoilersChange(!hideSpoilers)}
        >
          <img src={`/images/${hideSpoilers ? 'b4c23' : '94f51'}.svg`} alt="" />
        </button>
      </div>
    </div>
  )
}

export default CommentFilters
