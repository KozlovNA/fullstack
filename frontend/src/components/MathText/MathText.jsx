import { useEffect, useRef } from 'react'
import katex from 'katex'
import renderMathInElement from 'katex/contrib/auto-render'
import 'katex/dist/katex.min.css'
import './MathText.css'

function MathText({ text, type = 'text', preview = false }) {
  const elementRef = useRef(null)

  useEffect(() => {
    const element = elementRef.current
    element.textContent = text
    if (type === 'code') return

    const options = { throwOnError: false }
    if (type === 'math') {
      katex.render(text, element, { ...options, displayMode: !preview })
    } else {
      renderMathInElement(element, {
        ...options,
        delimiters: [
          { left: '$$', right: '$$', display: !preview },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: !preview },
        ],
      })
    }
  }, [text, type, preview])

  return (
    <span
      ref={elementRef}
      className={`math-text ${preview ? 'math-text--preview' : ''}`}
    />
  )
}

export default MathText
