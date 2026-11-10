import { plural } from '../../utils/plural'
import './PanelHeader.css'

function PanelHeader({ commentsCount, questionsCount, spoilersCount, onClose }) {
  return (
    <div className="panel-header">
      <div className="panel-header__text">
        <h2 className="panel-header__title">Обсуждение абзаца</h2>
        <div className="panel-header__stats">
          {plural(commentsCount, ['комментарий', 'комментария', 'комментариев'])}
          {' '}&middot;{' '}
          {plural(questionsCount, ['вопрос', 'вопроса', 'вопросов'])}
          {' '}&middot;{' '}
          {plural(spoilersCount, ['спойлер', 'спойлера', 'спойлеров'])}
        </div>
      </div>
      <button aria-label="Закрыть обсуждение" className="panel-header__close" type="button" onClick={onClose}>&times;</button>
    </div>
  )
}

export default PanelHeader
