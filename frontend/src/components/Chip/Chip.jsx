import './Chip.css'

function Chip({ label, isActive, onClick }) {
  return (
    <button className={`chip ${isActive ? 'chip--active' : ''}`} type="button" onClick={onClick}>
      {label}
    </button>
  )
}

export default Chip
