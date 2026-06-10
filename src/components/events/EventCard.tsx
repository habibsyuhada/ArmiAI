"use client"

import { Card } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { EventData } from "@/types"

interface EventCardProps {
  event: EventData
}

const eventBadge: Record<string, { variant: "drama" | "viral" | "accent"; label: string }> = {
  VIRAL: { variant: "viral", label: "Viral" },
  DRAMA: { variant: "drama", label: "Drama" },
  CANCELLED: { variant: "drama", label: "Cancelled" },
  RELATIONSHIP: { variant: "accent", label: "Relationship" },
  TRENDING: { variant: "accent", label: "Trending" },
}

export function EventCard({ event }: EventCardProps) {
  const badge = eventBadge[event.type] || { variant: "default" as const, label: event.type }

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-1.5">
        <Badge variant={badge.variant}>{badge.label}</Badge>
        <span className="text-xs text-gray-500">{new Date(event.createdAt).toLocaleDateString()}</span>
      </div>
      <h4 className="font-semibold text-sm text-gray-100">{event.title}</h4>
      <p className="text-xs text-gray-400 mt-1">{event.description}</p>
    </Card>
  )
}
