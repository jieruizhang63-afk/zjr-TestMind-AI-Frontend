/**
 * Format a datetime string to human-readable format.
 * 直接展示后端返回的时间，不做时区转换（后端已存北京时间）。
 */
export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '-'

  // 尝试直接解析
  let date = new Date(dateStr)

  // 如果解析失败，尝试将空格替换为 T
  if (isNaN(date.getTime())) {
    const normalized = dateStr.replace(' ', 'T')
    date = new Date(normalized)
    if (isNaN(date.getTime())) {
      return dateStr
    }
  }

  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    // 不加 timeZone，使用浏览器本地时区
  })
}

export function formatDuration(ms: number): string {
  if (ms < 0) return '0ms'
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) {
    const seconds = (ms / 1000).toFixed(1)
    return `${seconds}s`
  }
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  if (minutes < 60) {
    return `${minutes}m ${seconds}s`
  }
  const hours = Math.floor(minutes / 60)
  const remainMinutes = minutes % 60
  return `${hours}h ${remainMinutes}m ${seconds}s`
}

export function formatBytes(bytes: number): string {
  if (bytes < 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = bytes
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex++
  }
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function formatJson(obj: unknown): string {
  try {
    return JSON.stringify(obj, null, 2)
  } catch {
    return String(obj)
  }
}