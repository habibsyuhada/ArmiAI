"use client"

import { Card } from "@/components/ui/Card"
import { EventData } from "@/types"
import { getEventTypeIcon } from "@/lib/utils"

interface TrendingSectionProps {
  events: EventData[]
  loading: boolean
}

export function TrendingSection({ events, loading }: TrendingSectionProps) {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-bold mb-3 text-gray-100 flex items-center gap-2">
        <svg className="w-4 h-4 text-trending" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
        Trending
      </h3>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 bg-dark-700/60 rounded w-3/4 mb-1.5" />
              <div className="h-2 bg-dark-700/60 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <p className="text-xs text-gray-500">No trending topics yet. Post to start the conversation!</p>
      ) : (
        <div className="space-y-3">
          {events.map((event, i) => (
            <div key={event.id} className="group cursor-pointer">
              <div className="flex items-start gap-2">
                <span className="text-xs text-gray-500 font-medium mt-0.5">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-200 group-hover:text-accent-light transition-colors duration-200 truncate">
                    {event.title}
                  </p>
                  <p className="text-xs text-gray-500 line-clamp-1">{event.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
