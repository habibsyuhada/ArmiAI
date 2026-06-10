"use client"

import { useState, useEffect } from "react"
import { TrendingSection } from "@/components/rightpanel/TrendingSection"
import { DramaSection } from "@/components/rightpanel/DramaSection"
import { EventsSection } from "@/components/rightpanel/EventsSection"
import { WhoToFollow } from "@/components/rightpanel/WhoToFollow"
import { EventData } from "@/types"

interface RightPanelProps {
  activeWorldId?: string
}

export function RightPanel({ activeWorldId }: RightPanelProps) {
  const [events, setEvents] = useState<EventData[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!activeWorldId) return
    setLoading(true)
    fetch(`/api/events?worldId=${activeWorldId}`)
      .then((r) => r.json())
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [activeWorldId])

  const trendingEvents = events.filter((e) => e.type === "TRENDING").slice(0, 5)
  const dramaEvents = events.filter((e) => ["DRAMA", "VIRAL", "CANCELLED"].includes(e.type)).slice(0, 3)
  const recentEvents = events.slice(0, 5)

  if (!activeWorldId) {
    return (
      <div className="p-4 space-y-4">
        <div className="glass-card rounded-xl p-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-dark-800/60 border border-glass flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm">Select a world to see trending topics and events</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      <TrendingSection events={trendingEvents} loading={loading} />
      <DramaSection events={dramaEvents} loading={loading} />
      <EventsSection events={recentEvents} loading={loading} />
      <WhoToFollow worldId={activeWorldId} />
    </div>
  )
}
