import { useEffect, useRef, useState } from 'react'
import './Composer.css'

function Composer({ onSubmit, replyTo, onCancelReply }) {
  const [text, setText] = useState('')
  const [isSpoiler, setIsSpoiler] = useState(false)
  const [isQuestion, setIsQuestion] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  const canSend = text.trim() !== '' && !isSending

  useEffect(() => {
    if (replyTo) {
      inputRef.current.focus()
    }
  }, [replyTo])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSend) {
      return
    }

    setIsSending(true)
    setError(null)
    try {
      await onSubmit({ text: text.trim(), isSpoiler, isQuestion })
      setText('')
      setIsSpoiler(false)
      setIsQuestion(false)
    } catch {
      setError('Попробуйте еще раз.')
    } finally {
      setIsSending(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.currentTarget.form.requestSubmit()
    }
  }

  return (
    <div className="composer">
      {replyTo && (
        <div className="composer__reply">
          Ответ для <b>{replyTo.user.name}</b>
          <button
            className="composer__reply-cancel"
            type="button"
            onClick={onCancelReply}
          >
            &times;
          </button>
        </div>
      )}
      <form className="composer__box" onSubmit={handleSubmit}>
        <textarea
          ref={inputRef}
          className="composer__input"
          placeholder={replyTo ? 'Ваш ответ...' : 'Что думаете об этом абзаце?'}
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="composer__row">
          <div className="composer__checks">
            <label className="composer__check">
              <input
                type="checkbox"
                checked={isSpoiler}
                onChange={(e) => setIsSpoiler(e.target.checked)}
              />
              Спойлер
            </label>
            <label className="composer__check">
              <input
                type="checkbox"
                checked={isQuestion}
                onChange={(e) => setIsQuestion(e.target.checked)}
              />
              Вопрос
            </label>
          </div>
          <button
            className="composer__submit"
            type="submit"
            disabled={!canSend}
          >
            {isSending ? 'Отправка...' : 'Отправить'}
          </button>
        </div>
      </form>
      {error && (
        <p className="composer__error">Не удалось отправить: {error}</p>
      )}
      <p className="composer__note">
        <img src="/images/7b140.svg" alt="" />
        Комментарии проверяет AI-модерация: токсичность и спойлеры
      </p>
    </div>
  )
}

export default Composer
