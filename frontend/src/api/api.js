const API_URL = import.meta.env.VITE_API_URL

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
