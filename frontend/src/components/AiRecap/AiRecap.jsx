import { useState } from 'react'
import './AiRecap.css'

function AiRecap({ text }) {
  const [isHidden, setIsHidden] = useState(false)
  const [expanded, setExpanded] = useState(false)
  if (isHidden)
    return (
      <button className="text-button" onClick={() => setIsHidden(false)}>
        Показать пересказ прошлых глав
      </button>
    )

  return (
    <section className="ai-recap">
      <div className="ai-recap__head">
        <img src="/images/1731a.svg" alt="" />
        <span className="ai-recap__title">Что было в предыдущих главах</span>
        <span className="ai-recap__tag">AI-пересказ</span>
      </div>
      <p
        className={`ai-recap__text ${expanded ? '' : 'ai-recap__text--short'}`}
      >
        {text}
      </p>
      <div className="ai-recap__actions">
        <button
          className="ai-recap__more"
          type="button"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Свернуть' : 'Подробнее'}
        </button>
        <button
          className="ai-recap__hide"
          type="button"
          onClick={() => setIsHidden(true)}
        >
          Скрыть
        </button>
      </div>
    </section>
  )
}

export default AiRecap
