import './QuotedParagraph.css'

function QuotedParagraph({ text }) {
  return (
    <div className="quote">
      <blockquote className="quote__text">
        <span className="quote__clamp">&laquo;{text}&raquo;</span>
      </blockquote>
    </div>
  )
}

export default QuotedParagraph
