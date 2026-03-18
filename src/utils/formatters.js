import { format, parseISO } from 'date-fns'

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'EEE, MMM d, yyyy')
  } catch {
    return dateStr
  }
}

export const formatTime = (timeStr) => {
  if (!timeStr) return '—'
  try {
    const [h, m] = timeStr.split(':')
    const d = new Date()
    d.setHours(Number(h), Number(m))
    return format(d, 'h:mm a')
  } catch {
    return timeStr
  }
}

export const formatTimestamp = (ts) => {
  if (!ts) return '—'
  try {
    const date = ts.toDate ? ts.toDate() : new Date(ts)
    return format(date, 'MMM d, yyyy h:mm a')
  } catch {
    return '—'
  }
}
