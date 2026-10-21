import './Avatar.css'

function Avatar({ name, color, size }) {
  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)

  return (
    <div className="avatar" style={{ width: size, height: size, background: color }}>
      {initials}
    </div>
  )
}

export default Avatar
