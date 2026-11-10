function Switch({ checked, onChange, label }) {
  return (
    <label className="switch-label">
      <span>{label}</span>
      <span className="switch-control">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <img src={`/images/${checked ? '36964' : '94f51'}.svg`} alt="" />
      </span>
    </label>
  )
}

export default Switch
