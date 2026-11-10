import { Link } from 'react-router-dom'

function Logo() {
  return (
    <Link className="logo" to="/">
      <span className="logo__mark">R</span>ReadForAll
    </Link>
  )
}

export default Logo
