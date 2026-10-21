export function timeAgo(createdAt) {
  const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)

  if (minutes < 1) {
    return 'только что'
  }
  if (minutes < 60) {
    return `${minutes} мин назад`
  }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours} ч назад`
  }

  const days = Math.floor(hours / 24)
  if (days === 1) {
    return 'вчера'
  }
  return `${days} дн. назад`
}
