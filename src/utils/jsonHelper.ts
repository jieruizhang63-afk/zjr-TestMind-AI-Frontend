/**
 * Check if a string is valid JSON.
 */
export function isValidJson(str: string): boolean {
  try {
    JSON.parse(str)
    return true
  } catch {
    return false
  }
}

/**
 * Parse a JSON string into an unknown value.
 * Returns undefined if the string is not valid JSON.
 */
export function parseJson(str: string): unknown {
  try {
    return JSON.parse(str) as unknown
  } catch {
    return undefined
  }
}

/**
 * Recursively sort the keys of a plain object.
 * Returns a new object with sorted keys.
 */
export function sortObjectKeys(obj: Record<string, unknown>): Record<string, unknown> {
  const sorted: Record<string, unknown> = {}
  const keys = Object.keys(obj).sort()
  for (const key of keys) {
    const value = obj[key]
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      sorted[key] = sortObjectKeys(value as Record<string, unknown>)
    } else {
      sorted[key] = value
    }
  }
  return sorted
}
