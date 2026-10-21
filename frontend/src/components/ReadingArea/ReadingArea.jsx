import AiRecap from '../AiRecap/AiRecap'
import ChapterTitle from '../ChapterTitle/ChapterTitle'
import Paragraph from '../Paragraph/Paragraph'
import NarratorPlayer from '../NarratorPlayer/NarratorPlayer'
import './ReadingArea.css'

function ReadingArea({ chapter, paragraphs, commentCounts, selectedParagraphId, onSelectParagraph }) {
  const selectedIndex = paragraphs.findIndex((p) => p.id === selectedParagraphId)

  return (
    <div className="reading-area">
      <div className="reading-area__scroll">
        <div className="reading-area__column">
          <AiRecap text={chapter.aiRecap} />
          <ChapterTitle number={chapter.number} title={chapter.title} />
          {paragraphs.map((p) => (
            <Paragraph
              key={p.id}
              text={p.text}
              type={p.type}
              commentsCount={commentCounts[p.id] || 0}
              isSelected={p.id === selectedParagraphId}
              onSelect={() => onSelectParagraph(p.id)}
            />
          ))}
        </div>
      </div>

      <NarratorPlayer
        chapterNumber={chapter.number}
        paragraphIndex={selectedIndex >= 0 ? selectedIndex + 1 : 1}
        total={paragraphs.length}
      />
    </div>
  )
}

export default ReadingArea
