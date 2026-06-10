"use client"

import { useState, useEffect, useCallback } from "react"

const MAX_ENERGY = 20

export function useEnergy() {
  const [energy, setEnergy] = useState(MAX_ENERGY)
  const [maxEnergy] = useState(MAX_ENERGY)

  const fetchEnergy = useCallback(async () => {
    try {
      const res = await fetch("/api/energy")
      if (res.ok) {
        const data = await res.json()
        setEnergy(data.energy)
      }
    } catch (error) {
      console.error("Failed to fetch energy:", error)
    }
  }, [])

  useEffect(() => {
    fetchEnergy()
  }, [fetchEnergy])

  const updateEnergy = useCallback((newEnergy: number) => {
    setEnergy(newEnergy)
  }, [])

  return { energy, maxEnergy, updateEnergy, refetchEnergy: fetchEnergy }
}
