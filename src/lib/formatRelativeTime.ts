const MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * MINUTE_MS

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

/**
 * Formats an ISO timestamp for post and comment headers:
 * - Future or >= 24h old: full date and time (`dateStyle: 'medium'`, `timeStyle: 'short'`).
 * - Within the last 24h: relative hours and minutes (`baru saja`, `X menit yang lalu`, `X jam Y menit yang lalu`).
 */
export function formatRelativeTime(date: string): string {
  const parsedDate = new Date(date)
  const timestamp = parsedDate.getTime()
  if (Number.isNaN(timestamp)) {
    return date
  }

  const elapsedMs = Date.now() - timestamp
  if (elapsedMs < 0 || elapsedMs >= DAY_MS) {
    return dateTimeFormatter.format(parsedDate)
  }

  const totalMinutes = Math.floor(elapsedMs / MINUTE_MS)
  if (totalMinutes < 1) {
    return 'baru saja'
  }

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) {
    return `${minutes} menit yang lalu`
  }

  if (minutes === 0) {
    return `${hours} jam yang lalu`
  }

  return `${hours} jam ${minutes} menit yang lalu`
}
