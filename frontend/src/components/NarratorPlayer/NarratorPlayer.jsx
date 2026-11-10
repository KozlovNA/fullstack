import { useEffect, useState } from 'react'
import './NarratorPlayer.css'

function NarratorPlayer({
  chapterNumber,
  paragraphs,
  paragraphIndex,
  startParagraphIndex,
  settings,
  onNarration,
}) {
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(settings.speed)
  const [message, setMessage] = useState('')
  const currentIndex = playing ? paragraphIndex : startParagraphIndex

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  function togglePlay() {
    if (!window.speechSynthesis) {
      setMessage('Озвучка недоступна в этом браузере.')
      return
    }
    window.speechSynthesis.cancel()
    if (playing) {
      setPlaying(false)
      return
    }
    setPlaying(true)
    setMessage('')
    paragraphs
      .slice(startParagraphIndex)
      .forEach((paragraph, index, remaining) => {
        const speech = new SpeechSynthesisUtterance(paragraph.text)
        speech.lang = 'ru-RU'
        speech.rate = speed
        speech.onstart = () => onNarration(paragraph.id)
        speech.onend = () => {
          if (index === remaining.length - 1) setPlaying(false)
        }
        speech.onerror = (event) => {
          if (event.error !== 'interrupted' && event.error !== 'canceled') {
            setMessage('Не удалось включить озвучку.')
            setPlaying(false)
          }
        }
        window.speechSynthesis.speak(speech)
      })
  }

  function changeSpeed() {
    window.speechSynthesis?.cancel()
    setPlaying(false)
    setSpeed(speed >= 2 ? 0.75 : speed + 0.25)
  }

  return (
    <div className="player">
      <button
        className="player__play"
        type="button"
        aria-label={playing ? 'Приостановить озвучку' : 'Включить озвучку'}
        onClick={togglePlay}
      >
        {playing ? '||' : <img src="/images/49436.svg" alt="" />}
      </button>
      <div className="player__info">
        <span className="player__label">AI-диктор</span>
        <span className="player__title">
          {message ||
            `Глава ${chapterNumber} - абзац ${currentIndex + 1} из ${paragraphs.length}`}
        </span>
      </div>
      <div className="player__track">
        <div
          className="player__progress"
          style={{
            width: `${((currentIndex + 1) / paragraphs.length) * 100}%`,
          }}
        />
      </div>
      <button
        className="player__speed"
        type="button"
        aria-label="Скорость озвучки"
        onClick={changeSpeed}
      >
        {speed}x
      </button>
    </div>
  )
}

export default NarratorPlayer
