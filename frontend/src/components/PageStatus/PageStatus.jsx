function PageStatus({ error, empty }) {
  return (
    <div className="page-status" role="status">
      {error
        ? 'Не удалось загрузить страницу. Попробуйте ещё раз позже.'
        : empty || 'Загрузка...'}
    </div>
  )
}

export default PageStatus
