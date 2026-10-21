import './Tag.css'

const LABELS = {
  question: 'Вопрос',
  best: 'Лучший ответ',
  spoiler: 'Спойлер',
}

function Tag({ variant }) {
  return (
    <span className={`tag tag--${variant}`}>{LABELS[variant]}</span>
  )
}

export default Tag
