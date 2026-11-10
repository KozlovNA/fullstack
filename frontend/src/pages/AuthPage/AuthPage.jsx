import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Avatar from '../../components/Avatar/Avatar'
import Logo from '../../components/Logo/Logo'
import './AuthPage.css'

function AuthForm({ register }) {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [interests, setInterests] = useState([])
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    if (register && password !== fields.get('confirmation')) {
      setMessage('Пароли не совпадают.')
      return
    }
    navigate('/')
  }

  return (
    <div className="auth-form">
      <h1>{register ? 'Создайте аккаунт' : 'С возвращением'}</h1>
      <p className="page-subtitle">
        {register
          ? 'Личный кабинет с историей чтения и прогрессом по всем книгам'
          : 'Войдите, чтобы продолжить чтение с того же абзаца'}
      </p>
      <form onSubmit={handleSubmit}>
        {register && (
          <label className="field">
            Как вас зовут
            <input
              name="name"
              placeholder="Имя или никнейм"
              autoComplete="name"
              required
            />
          </label>
        )}
        <label className="field">
          Email
          <input
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>
        <div className={register ? 'auth-passwords' : ''}>
          <label className="field">
            Пароль
            <input
              name="password"
              type="password"
              placeholder={register ? 'От 8 символов' : 'Введите пароль'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={register ? 'new-password' : 'current-password'}
              minLength={register ? 8 : undefined}
              required
            />
          </label>
          {register && (
            <label className="field">
              Повторите пароль
              <input
                type="password"
                name="confirmation"
                placeholder="Еще раз"
                autoComplete="new-password"
                required
              />
            </label>
          )}
        </div>
        {register ? (
          <>
            <div className="password-strength">
              <span
                style={{
                  width: `${Math.min((password.length / 12) * 100, 100)}%`,
                }}
              />
            </div>
            <small className="muted">Используйте не менее 8 символов.</small>
            <fieldset className="auth-interests">
              <legend>
                Что вам интересно? <span className="muted">Необязательно</span>
              </legend>
              <div className="tags">
                {[
                  'Программирование',
                  'Математика',
                  'Базы данных',
                  'ML / AI',
                  'Художественная',
                ].map((interest) => (
                  <button
                    type="button"
                    className={`interest-chip ${interests.includes(interest) ? 'active' : ''}`}
                    key={interest}
                    onClick={() =>
                      setInterests(
                        interests.includes(interest)
                          ? interests.filter((item) => item !== interest)
                          : [...interests, interest],
                      )
                    }
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="auth-terms">
              <input type="checkbox" required />
              Принимаю правила сообщества и условия использования
            </label>
          </>
        ) : (
          <div className="auth-options">
            <label>
              <input type="checkbox" />
              Запомнить меня
            </label>
            <button
              className="text-button"
              type="button"
              onClick={() =>
                setMessage('Восстановление пароля пока недоступно.')
              }
            >
              Забыли пароль?
            </button>
          </div>
        )}
        {message && (
          <p className="form-message" role="alert">
            {message}
          </p>
        )}
        <button className="button button--primary auth-submit">
          {register ? 'Создать аккаунт' : 'Войти'}
        </button>
      </form>
      {!register && (
        <>
          <div className="auth-divider">
            <span>или продолжить через</span>
          </div>
          <div className="auth-social">
            <button
              className="button"
              onClick={() => setMessage('Вход через Google пока недоступен.')}
            >
              Google
            </button>
            <button
              className="button"
              onClick={() => setMessage('Вход через GitHub пока недоступен.')}
            >
              GitHub
            </button>
          </div>
        </>
      )}
      <p className="auth-switch">
        {register ? 'Уже есть аккаунт?' : 'Еще нет аккаунта?'}{' '}
        <Link to={register ? '/login' : '/register'}>
          {register ? 'Войти' : 'Зарегистрироваться'}
        </Link>
      </p>
      <p className="auth-note">
        Ваше место в книге, заметки и обсуждения всегда под рукой.
      </p>
    </div>
  )
}

function AuthPage({ register = false }) {
  return (
    <main className="auth-page">
      <aside className="auth-brand">
        <Logo />
        <div className="auth-brand__main">
          <h2>Книги, которые обсуждают по абзацам</h2>
          <p>
            Задавайте вопросы прямо в тексте, смотрите реакции других читателей
            и не теряйте нить благодаря AI-пересказу прошлых глав.
          </p>
          <div className="auth-preview" aria-label="Пример обсуждения">
            <div className="auth-preview__quote">
              <blockquote>
                Время делится на термы: каждый терм начинается с выборов, и в
                нем может быть не больше одного лидера.
              </blockquote>
              <span className="auth-preview__count">
                <span className="bubble" />
                24
              </span>
            </div>
            <div className="auth-preview__comment">
              <Avatar name="Анна Ким" color="#7c6ae0" size={28} />
              <div>
                <strong>Анна Ким</strong>
                <p>А зачем вообще нужны термы? Нельзя выбирать лидера по ID?</p>
              </div>
            </div>
            <div className="auth-preview__comment auth-preview__reply">
              <Avatar name="Дмитрий Волков" color="#2f8f5b" size={24} />
              <div>
                <strong>Дмитрий Волков</strong>{' '}
                <span className="badge badge--green">Лучший ответ</span>
                <p>
                  Терм - это логические часы: по нему узел понимает, что его
                  данные о лидере устарели.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="auth-brand__footer">
          <div className="auth-avatars">
            <Avatar name="Анна Ким" color="#7c6ae0" size={28} />
            <Avatar name="Дмитрий Волков" color="#2f8f5b" size={28} />
            <Avatar name="Максим Ли" color="#2d6cdf" size={28} />
            <Avatar name="Ирина Соколова" color="#b8487a" size={28} />
          </div>
          <span>Читайте и обсуждайте книги вместе</span>
        </div>
      </aside>
      <section className="auth-content">
        <AuthForm key={register ? 'register' : 'login'} register={register} />
      </section>
    </main>
  )
}

export default AuthPage
