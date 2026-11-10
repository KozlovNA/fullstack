import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import useFetch from '../../hooks/useFetch'
import { CURRENT_USER_ID } from '../../api/api'
import Avatar from '../Avatar/Avatar'
import Logo from '../Logo/Logo'
import PageStatus from '../PageStatus/PageStatus'
import './Layout.css'

function Layout() {
  const userRequest = useFetch(`/users/${CURRENT_USER_ID}`)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  function handleSearch(event) {
    event.preventDefault()
    navigate(`/catalog?q=${encodeURIComponent(search)}`)
  }

  if (userRequest.loading || userRequest.error)
    return <PageStatus error={userRequest.error} />
  const user = userRequest.data

  return (
    <div className="site">
      <header className="site-header">
        <div className="site-header__inner container">
          <Logo />
          <nav className="site-nav" aria-label="Основная навигация">
            <NavLink to="/" end>
              Главная
            </NavLink>
            <NavLink to="/catalog">Каталог</NavLink>
            <NavLink to="/profile">Мои книги</NavLink>
            <NavLink to="/discussions">Обсуждения</NavLink>
          </nav>
          <form className="site-search" onSubmit={handleSearch}>
            <img src="/images/2d16d.svg" alt="" />
            <input
              aria-label="Поиск книг"
              placeholder="Поиск книг, авторов, тем..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </form>
          <Link to="/profile" aria-label="Личный кабинет">
            <Avatar name={user.name} color={user.avatarColor} size={36} />
          </Link>
        </div>
      </header>
      <div className="site-content">
        <Outlet context={{ user, setUser: userRequest.setData }} />
      </div>
      <footer className="site-footer">
        <div className="container">
          <Logo />
          <span>
            О проекте &nbsp; / &nbsp; Правила сообщества &nbsp; / &nbsp;
            Поддержка
          </span>
          <span>2026 ReadForAll - учебный проект</span>
        </div>
      </footer>
    </div>
  )
}

export default Layout
