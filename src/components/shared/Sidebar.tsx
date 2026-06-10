"use client"

import { useSession } from "next-auth/react"
import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { ProfileCard } from "@/components/sidebar/ProfileCard"
import { WorldSwitcher } from "@/components/sidebar/WorldSwitcher"
import { Navigation } from "@/components/sidebar/Navigation"
import { StatsPanel } from "@/components/sidebar/StatsPanel"

interface WorldInfo {
  id: string
  title: string
  scenario: string
  isActive: boolean
}

interface SidebarProps {
  activeWorldId?: string
  onWorldChange?: (worldId: string) => void
}

export function Sidebar({ activeWorldId, onWorldChange }: SidebarProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [persona, setPersona] = useState<{ name: string; bio: string; avatarUrl: string | null } | null>(null)
  const [worlds, setWorlds] = useState<WorldInfo[]>([])
  const [stats, setStats] = useState({ posts: 0, characters: 0, relationshipAvg: 1 })

  const loadData = useCallback(async () => {
    const [personaRes, worldsRes] = await Promise.all([
      fetch("/api/persona"),
      fetch("/api/worlds"),
    ])
    if (personaRes.ok) {
      const p = await personaRes.json()
      if (p) setPersona(p)
    }
    if (worldsRes.ok) {
      const w = await worldsRes.json()
      setWorlds(w)
    }
  }, [])

  useEffect(() => {
    if (session?.user) loadData()
  }, [session, loadData])

  useEffect(() => {
    if (!activeWorldId) return
    fetch(`/api/worlds/${activeWorldId}`)
      .then((r) => r.json())
      .then((world) => {
        if (world.characters) {
          const avg = world.characters.length > 0
            ? world.characters.reduce((sum: number, c: { relationshipLevel: number }) => sum + c.relationshipLevel, 0) / world.characters.length
            : 1
          setStats({
            posts: world._count?.posts || 0,
            characters: world.characters.length,
            relationshipAvg: avg,
          })
        }
      })
      .catch(() => {})
  }, [activeWorldId])

  async function handleWorldSelect(worldId: string) {
    await fetch(`/api/worlds/${worldId}/activate`, { method: "POST" })
    if (onWorldChange) {
      onWorldChange(worldId)
    } else {
      router.push("/timeline")
    }
  }

  return (
    <div className="p-4 space-y-4">
      <ProfileCard
        name={persona?.name || session?.user?.name || "Guest"}
        bio={persona?.bio || "Your Persona"}
        avatarUrl={persona?.avatarUrl}
      />

      <WorldSwitcher
        worlds={worlds}
        activeWorldId={activeWorldId}
        onSelect={handleWorldSelect}
      />

      {activeWorldId && (
        <StatsPanel
          posts={stats.posts}
          characters={stats.characters}
          relationshipAvg={stats.relationshipAvg}
        />
      )}

      <Navigation activeWorldId={activeWorldId} />

      <Link href="/onboarding/persona">
        <Button variant="secondary" className="w-full" size="sm">
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
          </svg>
          Edit Persona
        </Button>
      </Link>
    </div>
  )
}
