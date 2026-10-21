import { useState } from 'react'
import './AiRecap.css'

function AiRecap({ text }) {
  const [isHidden, setIsHidden] = useState(false)

  if (isHidden) {
    return null
  }

  return (
    <section className="ai-recap">
      <div className="ai-recap__head">
        <span className="ai-recap__icon">&#10022;</span>
        <span className="ai-recap__title">Что было в предыдущих главах</span>
        <span className="ai-recap__tag">AI-пересказ</span>
      </div>
      <p className="ai-recap__text">{text}</p>
      <div className="ai-recap__actions">
        <button className="ai-recap__more" type="button">Подробнее</button>
        <button className="ai-recap__hide" type="button" onClick={() => setIsHidden(true)}>
          Скрыть
        </button>
      </div>
    </section>
  )
}

export default AiRecap
