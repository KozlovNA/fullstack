const API_URL = import.meta.env.VITE_API_URL
export const CURRENT_USER_ID = 1

export async function request(path, options) {
  const response = await fetch(API_URL + path, options)

  if (!response.ok) {
    throw new Error(`Ошибка ${response.status}`)
  }

  return response.json()
}

export function getChapter(id) {
  return request(`/chapters/${id}?_expand=book`)
}

export function getParagraphs(chapterId) {
  return request(`/paragraphs?chapterId=${chapterId}&_sort=order`)
}

export function getComments() {
  return request('/comments?_expand=user')
}

export function createComment(data) {
  return request('/comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function updateComment(id, changes) {
  return request(`/comments/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
}

export function deleteComment(id) {
  return request(`/comments/${id}`, {
    method: 'DELETE',
  })
}

export function saveRecord(path, method, data, options = {}) {
  return request(path, {
    ...options,
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

let readingSaveQueue = Promise.resolve()

export function saveReadingProgress(data) {
  async function save() {
    const entries = await request(
      `/library?userId=${data.userId}&bookId=${data.bookId}`,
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
        ...data,
        percent: Math.max(entry?.percent || 0, data.percent),
        status:
          data.percent === 100 || entry?.status === 'finished'
            ? 'finished'
            : 'reading',
        updatedAt: new Date().toISOString(),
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
