import MathText from '../MathText/MathText'
import './QuotedParagraph.css'

function QuotedParagraph({ text, type }) {
  return (
    <div className="quote">
      <blockquote className="quote__text">
        <MathText text={text} type={type} preview />
      </blockquote>
    </div>
  )
}

export default QuotedParagraph
