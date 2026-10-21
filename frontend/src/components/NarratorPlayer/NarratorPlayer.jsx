import './NarratorPlayer.css'

function NarratorPlayer({ chapterNumber, paragraphIndex, total }) {
  return (
    <div className="player">
      <button className="player__play" type="button">&#9654;</button>
      <div className="player__info">
        <span className="player__label">AI-диктор</span>
        <span className="player__title">
          Глава {chapterNumber} &middot; абзац {paragraphIndex} из {total}
        </span>
      </div>
      <div className="player__track">
        <div className="player__progress" />
      </div>
      <span className="player__time">12:34 / 38:10</span>
      <button className="player__speed" type="button">1.0&times;</button>
    </div>
  )
}

export default NarratorPlayer
