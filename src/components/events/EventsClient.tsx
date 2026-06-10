"use client"

import { Card } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { PageHeader } from "@/components/shared/PageHeader"
import { EventData } from "@/types"

interface EventsClientProps {
  worldId: string
  worldTitle: string
  events: EventData[]
}

const eventBadge: Record<string, { variant: "drama" | "viral" | "accent"; label: string }> = {
  VIRAL: { variant: "viral", label: "Viral" },
  DRAMA: { variant: "drama", label: "Drama" },
  CANCELLED: { variant: "drama", label: "Cancelled" },
  RELATIONSHIP: { variant: "accent", label: "Relationship" },
  TRENDING: { variant: "accent", label: "Trending" },
}

export function EventsClient({ worldTitle, events }: EventsClientProps) {
  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Events" description={worldTitle} />

      <div className="space-y-3">
        {events.map((event) => {
          const badge = eventBadge[event.type] || { variant: "default" as const, label: event.type }
          return (
            <Card key={event.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(event.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-gray-100">{event.title}</h3>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">{event.description}</p>
                </div>
              </div>
            </Card>
          )
        })}
        {events.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-dark-800/60 border border-glass flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p className="text-gray-500">No events yet. Keep posting to generate world events!</p>
          </div>
        )}
      </div>
    </div>
  )
}
