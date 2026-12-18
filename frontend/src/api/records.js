const relations = ['user', 'book', 'chapter', 'paragraph', 'parent', 'replyTo']

function camelCase(key) {
  return key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

export function fromApi(record) {
  const result = {}
  for (const [key, value] of Object.entries(record)) {
    const name = camelCase(key)
    if (key.endsWith('_detail')) {
      result[camelCase(key.slice(0, -7))] = value && fromApi(value)
    } else if (relations.includes(name)) {
      result[name + 'Id'] = value
    } else {
      result[name] = value
    }
  }

  if ('user_name' in record) {
    result.user = { id: record.user, name: record.user_name, avatarColor: record.user_color }
  }
  if ('username' in record) {
    const { hideSpoilers, recap, autoScroll, voice, speed } = result
    result.settings = { hideSpoilers, recap, autoScroll, voice, speed }
    result.handle = record.username
    result.joinedAt = record.date_joined
    result.badges = record.badge_names
  }
  if (record.file) {
    const file = new URL(record.file, window.location.origin)
    result.fileUrl = file.pathname.startsWith('/media/') ? file.pathname + file.search : file.href
  }
  if (result.chapter) result.chapterId = result.chapter.id
  return result
}

export function toApi(data) {
  const { settings, ...fields } = data
  const result = {}
  for (const [name, value] of Object.entries({ ...fields, ...settings })) {
    const key = name === 'handle' ? 'username' : name.replace(/Id$/, '')
    result[key.replace(/[A-Z]/g, (letter) => '_' + letter.toLowerCase())] = value
  }
  return result
}
