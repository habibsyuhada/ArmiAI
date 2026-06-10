"use client"

import { useState, useEffect, useCallback } from "react"

interface UserStats {
  xp: number
  level: number
  xpToNextLevel: number
  xpForCurrentLevel: number
  xpPerLevel: number
  postsCount: number
  commentsCount: number
  worldsCount: number
  followersCount: number
  messagesCount: number
  eventsCount: number
  likesReceived: number
}

export function useUserStats() {
  const [stats, setStats] = useState<UserStats | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/user/stats")
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch user stats:", error)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return { stats, refetchStats: fetchStats }
}
