"use client"

import { Card } from "@/components/ui/Card"
import { EventData } from "@/types"
import { getEventTypeIcon, getEventTypeColor } from "@/lib/utils"
import { formatRelativeTime } from "@/lib/utils"

interface DramaSectionProps {
  events: EventData[]
  loading: boolean
}

export function DramaSection({ events, loading }: DramaSectionProps) {
  if (loading) {
    return (
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-3 text-gray-100 flex items-center gap-2">
          <span className="text-drama">⚡</span>
          Drama Alerts
        </h3>
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 bg-dark-700/60 rounded w-3/4 mb-1.5" />
              <div className="h-2 bg-dark-700/60 rounded w-full" />
            </div>
          ))}
        </div>
      </Card>
    )
  }

  if (events.length === 0) return null

  return (
    <Card className="p-4 border-drama/20 bg-drama/5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">⚡</span>
        <h3 className="text-sm font-bold text-drama">Drama Alerts</h3>
      </div>
      <div className="space-y-3">
        {events.map((event) => (
          <div key={event.id} className="group cursor-pointer">
            <div className="flex items-start gap-2">
              <span className="text-sm">{getEventTypeIcon(event.type)}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-200 group-hover:text-drama transition-colors duration-200 truncate">
                    {event.title}
                  </p>
                  <span className="text-[10px] text-gray-600 flex-shrink-0">
                    {formatRelativeTime(event.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{event.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
