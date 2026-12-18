import { fromApi, toApi } from './records'

// На другом устройстве 127.0.0.1 указывает на само устройство.
const localDev = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(window.location.hostname)
const API_URL = localDev ? import.meta.env.VITE_API_URL : '/api'
export const CURRENT_USER_ID = 1

export async function request(path, options) {
  const [resource, query] = path.split('?')
  const url = API_URL + resource + '/' + (query ? '?' + query : '')
  const response = await fetch(url, options)

  if (!response.ok) {
    throw new Error(`Ошибка ${response.status}`)
  }

  if (response.status === 204) return null
  const data = await response.json()
  return Array.isArray(data) ? data.map(fromApi) : fromApi(data)
}

export function getChapter(id) {
  return request(`/chapters/${id}`)
}

export function getParagraphs(chapterId) {
  return request(`/paragraphs?chapter=${chapterId}&ordering=order`)
}

export function getComments() {
  return request('/comments')
}

export function createComment(data) {
  return saveRecord('/comments', 'POST', data)
}

export function updateComment(id, changes) {
  return saveRecord(`/comments/${id}`, 'PATCH', changes)
}

export function deleteComment(id) {
  return removeRecord(`/comments/${id}`)
}

export function saveRecord(path, method, data, options = {}) {
  return request(path, {
    ...options,
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toApi(data)),
  })
}

let readingSaveQueue = Promise.resolve()

export function saveReadingProgress(data) {
  async function save() {
    const entries = await request(
      `/library?user=${data.userId}&book=${data.bookId}`,
    )
    const entry = entries[0]
    if (
      entry?.chapterId === data.chapterId &&
      entry.paragraphId === data.paragraphId
    )
      return entry

    return saveRecord(
      entry ? `/library/${entry.id}` : '/library',
      entry ? 'PATCH' : 'POST',
      {
        bookId: data.bookId,
        userId: data.userId,
        paragraphId: data.paragraphId,
        percent: Math.max(entry?.percent || 0, data.percent),
        status:
          data.percent === 100 || entry?.status === 'finished'
            ? 'finished'
            : 'reading',
      },
      { keepalive: true },
    )
  }

  const result = readingSaveQueue.then(save, save)
  readingSaveQueue = result
  return result
}

export function waitForReadingProgress() {
  return readingSaveQueue.catch(() => {})
}

export function removeRecord(path) {
  return request(path, { method: 'DELETE' })
}
