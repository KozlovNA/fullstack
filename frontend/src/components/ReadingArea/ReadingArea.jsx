import { useEffect, useRef } from 'react'
import AiRecap from '../AiRecap/AiRecap'
import ChapterTitle from '../ChapterTitle/ChapterTitle'
import Paragraph from '../Paragraph/Paragraph'
import NarratorPlayer from '../NarratorPlayer/NarratorPlayer'
import './ReadingArea.css'

function ReadingArea({
  chapter,
  paragraphs,
  commentCounts,
  selectedParagraphId,
  initialParagraphId,
  readingParagraphId,
  onReadParagraph,
  onSelectParagraph,
  showRecap,
  showPlayer,
  settings,
  onNarration,
  children,
}) {
  const scrollRef = useRef(null)
  const restoring = useRef(true)
  const readingIndex = paragraphs.findIndex((p) => p.id === readingParagraphId)
  const selectedIndex = paragraphs.findIndex(
    (p) => p.id === selectedParagraphId,
  )

  useEffect(() => {
    const container = scrollRef.current
    const paragraph = document.getElementById(`paragraph-${initialParagraphId}`)
    let active = true
    let frame
    restoring.current = true

    function restoreScroll() {
      if (paragraph) {
        container.scrollTop +=
          paragraph.getBoundingClientRect().top -
          container.getBoundingClientRect().top -
          16
      }
    }

    restoreScroll()
    // Шрифты формул могут изменить высоту абзацев после первой отрисовки.
    document.fonts.ready.then(() => {
      if (!active) return
      restoreScroll()
      frame = requestAnimationFrame(() => {
        restoring.current = false
      })
    })
    return () => {
      active = false
      cancelAnimationFrame(frame)
    }
  }, [initialParagraphId])

  function handleScroll(event) {
    if (restoring.current) return
    const container = event.currentTarget
    const line = container.getBoundingClientRect().top + 32
    let index = 0
    container.querySelectorAll('.paragraph').forEach((paragraph, i) => {
      if (paragraph.getBoundingClientRect().top <= line) index = i
    })
    if (
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - 2
    ) {
      index = paragraphs.length - 1
    }
    onReadParagraph(paragraphs[index].id)
  }

  return (
    <div className="reading-area">
      <div
        className="reading-area__scroll"
        ref={scrollRef}
        onScroll={handleScroll}
      >
        <div className="reading-area__column">
          {showRecap && chapter.aiRecap && <AiRecap text={chapter.aiRecap} />}
          <ChapterTitle number={chapter.number} title={chapter.title} />
          {paragraphs.map((p) => (
            <Paragraph
              key={p.id}
              id={p.id}
              text={p.text}
              type={p.type}
              commentsCount={commentCounts[p.id] || 0}
              isSelected={p.id === selectedParagraphId}
              onSelect={() => onSelectParagraph(p.id)}
            />
          ))}
          {children}
        </div>
      </div>

      {showPlayer && (
        <NarratorPlayer
          chapterNumber={chapter.number}
          paragraphs={paragraphs}
          paragraphIndex={Math.max(0, readingIndex)}
          startParagraphIndex={Math.max(0, selectedIndex)}
          settings={settings}
          onNarration={onNarration}
        />
      )}
    </div>
  )
}

export default ReadingArea
