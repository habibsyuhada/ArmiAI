"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/Card"

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt?: string
}

export function AchievementsList() {
  const [unlocked, setUnlocked] = useState<Achievement[]>([])
  const [locked, setLocked] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAchievements() {
      try {
        const res = await fetch("/api/user/achievements")
        if (res.ok) {
          const data = await res.json()
          setUnlocked(data.unlocked || [])
          setLocked(data.locked || [])
        }
      } catch (error) {
        console.error("Failed to fetch achievements:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchAchievements()
  }, [])

  if (loading) {
    return (
      <Card className="p-4">
        <h3 className="text-sm font-semibold text-gray-100 mb-3">Achievements</h3>
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-dark-800/40 animate-pulse">
              <div className="w-8 h-8 bg-dark-700/60 rounded-full" />
              <div className="flex-1">
                <div className="h-2 bg-dark-700/60 rounded w-1/2 mb-1" />
                <div className="h-2 bg-dark-700/60 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-100">Achievements</h3>
        <span className="text-xs text-gray-500">{unlocked.length}/{unlocked.length + locked.length}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {unlocked.map((ach) => (
          <div
            key={ach.id}
            className="flex items-center gap-2 p-2 rounded-lg bg-accent/5 border border-accent/20"
          >
            <span className="text-lg">{ach.icon}</span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-100 truncate">{ach.name}</p>
              <p className="text-[10px] text-gray-400 truncate">{ach.description}</p>
            </div>
          </div>
        ))}

        {locked.map((ach) => (
          <div
            key={ach.id}
            className="flex items-center gap-2 p-2 rounded-lg bg-dark-800/40 opacity-50"
          >
            <span className="text-lg grayscale">🔒</span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-300 truncate">{ach.name}</p>
              <p className="text-[10px] text-gray-500 truncate">{ach.description}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
