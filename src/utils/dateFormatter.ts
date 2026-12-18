const monthYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const fullDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * Formats a date while preserving its original precision.
 *
 * Supported formats:
 * YYYY
 * YYYY-MM
 * YYYY-MM-DD
 */
export function formatDate(value: string): string {
  const normalizedValue = value.trim()

  if (/^\d{4}$/.test(normalizedValue)) {
    return normalizedValue
  }

  const isMonthYear = /^\d{4}-\d{2}$/.test(normalizedValue)
  const isFullDate = /^\d{4}-\d{2}-\d{2}$/.test(normalizedValue)

  if (!isMonthYear && !isFullDate) {
    return 'Unknown date'
  }

  const isoDate = isMonthYear ? `${normalizedValue}-01` : normalizedValue

  const date = new Date(`${isoDate}T00:00:00Z`)

  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate) {
    return 'Unknown date'
  }

  return isMonthYear ? monthYearFormatter.format(date) : fullDateFormatter.format(date)
}

/**
 * Formats a date range.
 * A null end date represents an ongoing activity.
 */
export function formatDateRange(startDate: string, endDate: string | null): string {
  const start = formatDate(startDate)
  const end = endDate === null ? 'Present' : formatDate(endDate)

  return `${start} – ${end}`
}
