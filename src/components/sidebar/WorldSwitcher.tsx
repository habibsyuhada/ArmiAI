"use client"

import Link from "next/link"
import { Card } from "@/components/ui/Card"

interface World {
  id: string
  title: string
  scenario: string
  isActive?: boolean
}

interface WorldSwitcherProps {
  worlds: World[]
  activeWorldId?: string
  onSelect: (worldId: string) => void
}

export function WorldSwitcher({ worlds, activeWorldId, onSelect }: WorldSwitcherProps) {
  if (worlds.length === 0) return null

  return (
    <Card className="p-3">
      <p className="text-xs font-medium text-gray-500 mb-2 px-1 uppercase tracking-wider">Your Worlds</p>
      <div className="space-y-0.5">
        {worlds.map((w) => (
          <button
            key={w.id}
            onClick={() => onSelect(w.id)}
            className={`w-full text-left block px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
              w.id === activeWorldId
                ? "bg-accent/15 text-accent-light border border-accent/20"
                : "text-gray-400 hover:bg-dark-700/40 hover:text-gray-200 border border-transparent"
            }`}
          >
            <span className="block font-medium truncate">{w.title}</span>
            <span className="block text-xs text-gray-500 truncate mt-0.5">{w.scenario}</span>
          </button>
        ))}
      </div>
    </Card>
  )
}
