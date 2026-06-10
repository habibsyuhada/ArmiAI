"use client"

import { Card } from "@/components/ui/Card"

interface StatsPanelProps {
  posts: number
  characters: number
  relationshipAvg: number
}

export function StatsPanel({ posts, characters, relationshipAvg }: StatsPanelProps) {
  return (
    <Card className="p-3">
      <p className="text-xs font-medium text-gray-500 mb-3 px-1 uppercase tracking-wider">World Stats</p>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2 rounded-lg bg-dark-700/30">
          <p className="text-lg font-bold text-gradient">{posts}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">Posts</p>
        </div>
        <div className="p-2 rounded-lg bg-dark-700/30">
          <p className="text-lg font-bold text-gradient">{characters}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">NPCs</p>
        </div>
        <div className="p-2 rounded-lg bg-dark-700/30">
          <p className="text-lg font-bold text-gradient">{relationshipAvg.toFixed(1)}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">Avg Rel</p>
        </div>
      </div>
    </Card>
  )
}
