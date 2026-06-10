"use client"

import { useEffect, useRef, useCallback, useState } from "react"

export interface ProactiveAction {
  type: string
  characterName: string
  content: string
}

interface UseProactivePollingOptions {
  worldId: string
  intervalMs?: number
  enabled?: boolean
  onActions?: (actions: ProactiveAction[]) => void
}

export function useProactivePolling({
  worldId,
  intervalMs = 60 * 1000, // 1 minute default
  enabled = true,
  onActions,
}: UseProactivePollingOptions) {
  const [lastCheck, setLastCheck] = useState<Date | null>(null)
  const [isPolling, setIsPolling] = useState(false)
  const [newContentCount, setNewContentCount] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const onActionsRef = useRef(onActions)

  useEffect(() => {
    onActionsRef.current = onActions
  }, [onActions])

  const checkProactive = useCallback(async () => {
    if (!worldId || !enabled) return

    setIsPolling(true)
    try {
      const res = await fetch("/api/ai/proactive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worldId }),
      })
      if (res.ok) {
        const data = await res.json()
        setLastCheck(new Date())
        if (data.actions && data.actions.length > 0) {
          setNewContentCount((c) => c + data.actions.length)
          onActionsRef.current?.(data.actions)
        }
      }
    } catch (err) {
      console.error("Proactive polling error:", err)
    } finally {
      setIsPolling(false)
    }
  }, [worldId, enabled])

  useEffect(() => {
    if (!enabled || !worldId) return

    // First check after 5 seconds
    const initialTimer = setTimeout(() => {
      checkProactive()
    }, 5000)

    // Then every interval
    intervalRef.current = setInterval(() => {
      checkProactive()
    }, intervalMs)

    return () => {
      clearTimeout(initialTimer)
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [worldId, enabled, intervalMs, checkProactive])

  return {
    lastCheck,
    isPolling,
    newContentCount,
    clearNewContent: () => setNewContentCount(0),
    checkNow: checkProactive,
  }
}
