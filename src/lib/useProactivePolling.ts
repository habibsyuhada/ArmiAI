"use client"

import { useEffect, useRef, useCallback, useState } from "react"

export interface ProactiveAction {
  type: string
  characterName: string
  content: string
}

interface UseProactivePollingOptions {
  worldId: string
  intervalMs?: number // default 5 minutes = 300000
  enabled?: boolean
  onActions?: (actions: ProactiveAction[]) => void
}

export function useProactivePolling({
  worldId,
  intervalMs = 5 * 60 * 1000,
  enabled = true,
  onActions,
}: UseProactivePollingOptions) {
  const [lastCheck, setLastCheck] = useState<Date | null>(null)
  const [isPolling, setIsPolling] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const onActionsRef = useRef(onActions)

  // Keep callback ref updated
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

        if (data.actions && data.actions.length > 0 && onActionsRef.current) {
          onActionsRef.current(data.actions)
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

    // Initial check after 3 seconds (delay to not block initial load)
    const initialTimer = setTimeout(() => {
      checkProactive()
    }, 3000)

    // Set up polling interval
    intervalRef.current = setInterval(() => {
      checkProactive()
    }, intervalMs)

    return () => {
      clearTimeout(initialTimer)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [worldId, enabled, intervalMs, checkProactive])

  return {
    lastCheck,
    isPolling,
    checkNow: checkProactive,
  }
}
