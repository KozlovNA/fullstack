import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Select from '../../components/Select/Select'
import useFetch from '../../hooks/useFetch'
import BookCard from '../../components/BookCard/BookCard'
import PageStatus from '../../components/PageStatus/PageStatus'
import './CatalogPage.css'

function CatalogPage() {
  const { data: books, loading, error } = useFetch('/books?_embed=comments')
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [topic, setTopic] = useState('Все книги')
  const [audio, setAudio] = useState('all')
  const [discussed, setDiscussed] = useState(false)
  const [level, setLevel] = useState('all')
  const [language, setLanguage] = useState('all')
  const [sort, setSort] = useState('popular')
  const [page, setPage] = useState(1)
  if (loading || error) return <PageStatus error={error} />

  const topics = ['Все книги', ...new Set(books.map((book) => book.topic))]
  const filtered = books
    .filter(
      (book) =>
        (topic === 'Все книги' || book.topic === topic) &&
        (audio === 'all' || book.audioType === audio) &&
        (!discussed || book.comments.length > 0) &&
        (level === 'all' || book.level === level) &&
        (language === 'all' || book.language === language) &&
        `${book.title} ${book.author} ${book.topic}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'new'
        ? b.year - a.year
        : sort === 'title'
          ? a.title.localeCompare(b.title)
          : b.rating - a.rating,
    )
  const pageCount = Math.max(1, Math.ceil(filtered.length / 8))
  const currentPage = Math.min(page, pageCount)

  function resetFilters() {
    setTopic('Все книги')
    setAudio('all')
    setDiscussed(false)
    setLevel('all')
    setLanguage('all')
    setPage(1)
  }

  return (
    <main className="container catalog-page">
      <h1>Каталог книг</h1>
      <p className="page-subtitle">
        Техническая и художественная литература. Читайте, слушайте и обсуждайте
        вместе.
      </p>
      <div className="topic-tabs">
        {topics.map((item) => (
          <button
            key={item}
            className={topic === item ? 'active' : ''}
            onClick={() => {
              setTopic(item)
              setPage(1)
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="catalog-layout">
        <aside className="card catalog-filters">
          <div className="section-heading">
            <h3>Фильтры</h3>
            <button className="text-button" onClick={resetFilters}>
              Сбросить
            </button>
          </div>
          <fieldset>
            <legend>Тематика</legend>
            {topics.slice(1).map((item) => (
              <label key={item}>
                <input
                  type="radio"
                  name="topic"
                  checked={topic === item}
                  onChange={() => {
                    setTopic(item)
                    setPage(1)
                  }}
                />
                {item}
                <small>
                  {books.filter((book) => book.topic === item).length}
                </small>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Формат</legend>
            {[
              ['all', 'Все форматы'],
              ['ai', 'С AI-озвучкой'],
              ['audio', 'Аудиокнига'],
            ].map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="audio"
                  checked={audio === value}
                  onChange={() => {
                    setAudio(value)
                    setPage(1)
                  }}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Сообщество</legend>
            <label>
              <input
                type="checkbox"
                checked={discussed}
                onChange={(event) => {
                  setDiscussed(event.target.checked)
                  setPage(1)
                }}
              />
              Есть обсуждения
            </label>
          </fieldset>
          <label className="field">
            Уровень
            <Select
              aria-label="Уровень"
              value={level}
              onChange={(event) => {
                setLevel(event.target.value)
                setPage(1)
              }}
            >
              <option value="all">Любой уровень</option>
              {[...new Set(books.map((book) => book.level))].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </label>
          <label className="field">
            Язык
            <Select
              aria-label="Язык"
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value)
                setPage(1)
              }}
            >
              <option value="all">Все языки</option>
              {[...new Set(books.map((book) => book.language))].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </label>
          <div className="catalog-hint">
            <img src="/images/1731a.svg" alt="" />
            <strong>Книги звучат по-новому</strong>
            <p>AI-диктор озвучивает книги, у которых нет аудиоверсии.</p>
          </div>
        </aside>
        <section className="catalog-results">
          <div className="catalog-toolbar">
            <span className="muted">
              Найдено книг: {filtered.length}
              {query && ` по запросу "${query}"`}
            </span>
            <label>
              Сортировка{' '}
              <Select
                aria-label="Сортировка"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value)
                  setPage(1)
                }}
              >
                <option value="popular">По популярности</option>
                <option value="new">Сначала новые</option>
                <option value="title">По названию</option>
              </Select>
            </label>
          </div>
          <div className="catalog-books">
            {filtered
              .slice((currentPage - 1) * 8, currentPage * 8)
              .map((book) => (
                <BookCard key={book.id} book={book} catalog />
              ))}
          </div>
          {!filtered.length && (
            <div className="empty-state">
              Книги не найдены. Попробуйте изменить запрос или фильтры.
            </div>
          )}
          {pageCount > 1 && (
            <nav className="pagination" aria-label="Страницы каталога">
              <button
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                &lt;
              </button>
              {Array.from({ length: pageCount }, (_, i) => (
                <button
                  key={i}
                  className={currentPage === i + 1 ? 'active' : ''}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                &gt;
              </button>
            </nav>
          )}
        </section>
      </div>
    </main>
  )
}

export default CatalogPage
