"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Avatar } from "@/components/ui/Avatar"
import { Badge } from "@/components/ui/Badge"
import { Loader } from "@/components/ui/Loader"
import { CharacterData } from "@/types"

const PRESET_CHARACTERS: { name: string; bio: string; personality: string[]; avatarUrl?: string }[] = [
  { name: "Luna Starweaver", bio: "A dreamy poet who finds magic in everyday moments.", personality: ["Creative", "Romantic", "Mysterious"] },
  { name: "Kai Riptide", bio: "A rebellious surfer with a heart of gold.", personality: ["Rebellious", "Energetic", "Loyal"] },
  { name: "Zara Void", bio: "A cynical hacker who knows all the secrets.", personality: ["Sarcastic", "Mysterious", "Witty"] },
  { name: "Finn Bramble", bio: "An overly optimistic gardener who talks to plants.", personality: ["Kind", "Funny", "Chill"] },
  { name: "Raven Moonshadow", bio: "A dramatic goth with a flair for the theatrical.", personality: ["Dramatic", "Creative", "Bold"] },
  { name: "Max Thunder", bio: "A high-energy streamer who lives for the spotlight.", personality: ["Energetic", "Ambitious", "Witty"] },
  { name: "Nova Starlight", bio: "An aspiring actress chasing her Hollywood dream.", personality: ["Ambitious", "Romantic", "Bold"] },
  { name: "Ash Winter", bio: "A quiet observer who notices everything.", personality: ["Thoughtful", "Mysterious", "Loyal"] },
]

const MIN_FOLLOWERS = 3
const MAX_FOLLOWERS = 5

export function FollowerPicker() {
  const router = useRouter()
  const [selected, setSelected] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [characters, setCharacters] = useState<CharacterData[]>([])
  const [worldId, setWorldId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const worldsRes = await fetch("/api/worlds")
      const worlds = await worldsRes.json()
      if (!worlds || worlds.length === 0) return

      setWorldId(worlds[0].id)

      const charsRes = await fetch(`/api/characters?worldId=${worlds[0].id}`)
      const existing = await charsRes.json()

      if (existing.length === 0) {
        const created = await Promise.all(
          PRESET_CHARACTERS.map((c) =>
            fetch("/api/characters", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...c, worldId: worlds[0].id }),
            }).then((r) => r.json())
          )
        )
        setCharacters(created)
      } else {
        setCharacters(existing)
      }
    }
    load()
  }, [])

  function toggleSelect(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= MAX_FOLLOWERS) return prev
      return [...prev, id]
    })
  }

  async function handleSelect() {
    if (selected.length < MIN_FOLLOWERS) return
    setLoading(true)

    await fetch("/api/characters/follower", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ characterIds: selected }),
    })

    if (worldId) {
      await fetch(`/api/worlds/${worldId}/activate`, { method: "POST" })
      fetch("/api/ai/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worldId }),
      }).catch(() => {})
    }

    router.push("/")
  }

  if (!worldId) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 mb-4">No world found. Create a world first.</p>
        <Button onClick={() => router.push("/onboarding/world")}>Go to World</Button>
      </div>
    )
  }

  if (characters.length === 0) {
    return <Loader />
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Pick Your Followers</h2>
        <p className="text-sm text-gray-500">
          Select {MIN_FOLLOWERS}-{MAX_FOLLOWERS} characters to seed your social network.
          <span className="ml-1 text-accent font-medium">{selected.length}/{MAX_FOLLOWERS} selected</span>
        </p>
      </div>
      <div className="grid gap-3 mb-6">
        {characters.map((char) => {
          let traits: string[] = []
          try {
            traits = JSON.parse(char.personality)
          } catch {
            traits = [char.personality]
          }

          const isSelected = selected.includes(char.id)
          const isDisabled = !isSelected && selected.length >= MAX_FOLLOWERS

          return (
            <button
              key={char.id}
              type="button"
              onClick={() => toggleSelect(char.id)}
              disabled={isDisabled}
              className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                isSelected
                  ? "border-accent/40 bg-accent/10 shadow-glow-sm"
                  : isDisabled
                    ? "border-glass bg-dark-800/20 opacity-50 cursor-not-allowed"
                    : "border-glass bg-dark-800/40 hover:bg-dark-700/40 hover:border-glass-hover"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar name={char.name} size="md" />
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full flex items-center justify-center shadow-glow-sm">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-gray-100">{char.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{char.bio}</p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {traits.map((trait) => (
                      <Badge key={trait} variant="accent" className="text-[10px] py-0">{trait}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>
      <Button onClick={handleSelect} loading={loading} disabled={selected.length < MIN_FOLLOWERS} className="w-full">
        {selected.length < MIN_FOLLOWERS
          ? `Select at least ${MIN_FOLLOWERS} followers`
          : `Enter Your World with ${selected.length} followers`}
        <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </Button>
    </div>
  )
}
