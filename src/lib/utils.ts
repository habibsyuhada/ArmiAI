export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)
  const diffMonth = Math.floor(diffDay / 30)

  if (diffSec < 60) return "just now"
  if (diffMin < 60) return `${diffMin}m`
  if (diffHour < 24) return `${diffHour}h`
  if (diffDay < 7) return `${diffDay}d`
  if (diffWeek < 4) return `${diffWeek}w`
  if (diffMonth < 12) return `${diffMonth}mo`
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function getEventTypeIcon(type: string): string {
  switch (type) {
    case "VIRAL": return "🔥"
    case "DRAMA": return "⚡"
    case "CANCELLED": return "🚫"
    case "RELATIONSHIP": return "💕"
    case "TRENDING": return "📈"
    default: return "📌"
  }
}

export function getEventTypeColor(type: string): string {
  switch (type) {
    case "VIRAL": return "text-viral"
    case "DRAMA": return "text-drama"
    case "CANCELLED": return "text-drama"
    case "RELATIONSHIP": return "text-accent-light"
    case "TRENDING": return "text-trending"
    default: return "text-gray-400"
  }
}
