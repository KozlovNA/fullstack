import { useEffect, useState } from 'react'
import { request, waitForReadingProgress } from '../api/api'

function useFetch(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setError(null)
      try {
        // Сначала сохраняем абзац, потом загружаем место для продолжения.
        if (path.startsWith('/library')) await waitForReadingProgress()
        const result = await request(path, { signal: controller.signal })
        if (!controller.signal.aborted) setData(result)
      } catch (err) {
        if (err.name !== 'AbortError') setError(err)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [path])

  return { data, loading, error, setData }
}

export default useFetch
