"use client"

import Link from "next/link"
import { Card } from "@/components/ui/Card"
import { EventData } from "@/types"
import { getEventTypeIcon, getEventTypeColor, formatRelativeTime } from "@/lib/utils"

interface EventsSectionProps {
  events: EventData[]
  loading: boolean
}

export function EventsSection({ events, loading }: EventsSectionProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
          <svg className="w-4 h-4 text-accent-light" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Recent Events
        </h3>
        <Link href="/events" className="text-xs text-accent-light hover:text-accent transition-colors">
          See all
        </Link>
      </div>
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
        <p className="text-xs text-gray-500">No events yet. Events are generated as you post.</p>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <Link key={event.id} href="/events" className="block group">
              <div className="flex items-start gap-2">
                <span className="text-sm">{getEventTypeIcon(event.type)}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-200 group-hover:text-accent-light transition-colors duration-200 truncate">
                      {event.title}
                    </p>
                    <span className="text-[10px] text-gray-600 flex-shrink-0">
                      {formatRelativeTime(event.createdAt)}
                    </span>
                  </div>
                  <p className={`text-xs ${getEventTypeColor(event.type)}`}>{event.type}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Card>
  )
}
