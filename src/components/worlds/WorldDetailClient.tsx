"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Avatar } from "@/components/ui/Avatar"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Textarea"
import { Modal } from "@/components/ui/Modal"
import { PageHeader } from "@/components/shared/PageHeader"

interface Character {
  id: string
  name: string
  bio: string
  personality: string
  avatarUrl: string | null
  isFollower: boolean
  relationshipLevel: number
  lastActiveAt: string | null
  createdAt: string
}

interface WorldDetailClientProps {
  world: {
    id: string
    title: string
    scenario: string
    fandom: string | null
    description: string
    isActive: boolean
    createdAt: string
    characters: Character[]
    _count: { posts: number; events: number }
  }
}

export function WorldDetailClient({ world }: WorldDetailClientProps) {
  const router = useRouter()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [newChar, setNewChar] = useState({ name: "", bio: "", personality: "" })
  const [characters, setCharacters] = useState(world.characters)

  function getPersonalityTraits(personality: string): string[] {
    try {
      return JSON.parse(personality)
    } catch {
      return [personality]
    }
  }

  function getRelationshipColor(level: number): string {
    if (level >= 8) return "text-emerald-400"
    if (level >= 5) return "text-amber-400"
    if (level >= 3) return "text-orange-400"
    return "text-red-400"
  }

  function getRelationshipBg(level: number): string {
    if (level >= 8) return "bg-emerald-400/10 border-emerald-400/20"
    if (level >= 5) return "bg-amber-400/10 border-amber-400/20"
    if (level >= 3) return "bg-orange-400/10 border-orange-400/20"
    return "bg-red-400/10 border-red-400/20"
  }

  async function activateWorld() {
    await fetch(`/api/worlds/${world.id}/activate`, { method: "POST" })
    router.push("/timeline")
  }

  async function handleCreateCharacter() {
    if (!newChar.name.trim() || !newChar.bio.trim() || !newChar.personality.trim()) return
    setCreating(true)
    setCreateError(null)

    const traits = newChar.personality
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    try {
      const res = await fetch("/api/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newChar.name.trim(),
          bio: newChar.bio.trim(),
          personality: traits,
          worldId: world.id,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setCreateError(data.error || "Failed to create character.")
        return
      }

      setCharacters((prev) => [...prev, { ...data, isFollower: false, relationshipLevel: 1 }])
      setNewChar({ name: "", bio: "", personality: "" })
      setShowCreateModal(false)
    } catch {
      setCreateError("Something went wrong. Try again.")
    } finally {
      setCreating(false)
    }
  }

  async function handleRandomGenerate() {
    setGenerating(true)
    setCreateError(null)

    try {
      const res = await fetch("/api/characters/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worldId: world.id }),
      })

      const data = await res.json()
      if (!res.ok) {
        setCreateError(data.error || "Failed to generate character.")
        return
      }

      setNewChar({
        name: data.name,
        bio: data.bio,
        personality: Array.isArray(data.personality) ? data.personality.join(", ") : data.personality,
      })
    } catch {
      setCreateError("Failed to generate character. Try again.")
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title={world.title}
        description={world.scenario}
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowCreateModal(true)}>
              + New Character
            </Button>
            {!world.isActive && (
              <Button size="sm" onClick={activateWorld}>Set Active</Button>
            )}
            <Link href="/timeline">
              <Button variant="secondary" size="sm">Timeline</Button>
            </Link>
          </div>
        }
      />

      <Card className="p-5 mb-6" variant="elevated">
        <div className="flex items-center gap-2 mb-3">
          {world.isActive && <Badge variant="accent">Active</Badge>}
          {world.fandom && <Badge variant="outline">{world.fandom}</Badge>}
        </div>
        <p className="text-sm text-gray-300 mb-4 leading-relaxed">{world.description}</p>
        <div className="flex flex-wrap gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
            {world.characters.length} characters
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
            </svg>
            {world._count.posts} posts
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            {world._count.events} events
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
            Created {new Date(world.createdAt).toLocaleDateString()}
          </span>
        </div>
      </Card>

      <h2 className="text-lg font-semibold mb-3 text-gray-100">Characters</h2>
      <div className="space-y-3">
        {characters.map((char) => {
          const traits = getPersonalityTraits(char.personality)
          return (
            <Card key={char.id} className="p-4">
              <div className="flex items-start gap-3">
                <Avatar name={char.name} src={char.avatarUrl} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-semibold text-sm text-gray-100">{char.name}</span>
                    {char.isFollower && <Badge variant="accent">Follower</Badge>}
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${getRelationshipBg(char.relationshipLevel)} ${getRelationshipColor(char.relationshipLevel)}`}>
                      Rel: {char.relationshipLevel}/10
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{char.bio}</p>
                  <div className="flex flex-wrap gap-1">
                    {traits.map((trait) => (
                      <Badge key={trait} variant="default">{trait}</Badge>
                    ))}
                  </div>
                  {char.lastActiveAt && (
                    <p className="text-[10px] text-gray-600 mt-2 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Last active: {new Date(char.lastActiveAt).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          )
        })}
        {characters.length === 0 && (
          <p className="text-center text-gray-500 py-8">No characters in this world yet.</p>
        )}
      </div>

      {/* Create Character Modal */}
      <Modal
        open={showCreateModal}
        onClose={() => { setShowCreateModal(false); setCreateError(null); }}
        title="Create New Character"
      >
        <div className="space-y-4">
          {createError && (
            <div className="p-3 rounded-lg bg-drama/10 border border-drama/30 text-sm text-drama">
              {createError}
            </div>
          )}
          <button
            type="button"
            onClick={handleRandomGenerate}
            disabled={generating}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-accent/30 bg-accent/10 text-accent-light text-sm font-medium hover:bg-accent/20 hover:border-accent/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating...
              </>
            ) : (
              <>🎲 Random Generate</>
            )}
          </button>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-glass" />
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="bg-dark-800/95 px-2 text-gray-500">or fill manually</span>
            </div>
          </div>
          <Input
            label="Name"
            placeholder="Character name"
            value={newChar.name}
            onChange={(e) => setNewChar((p) => ({ ...p, name: e.target.value }))}
          />
          <Textarea
            label="Bio"
            placeholder="A short bio about this character..."
            rows={3}
            value={newChar.bio}
            onChange={(e) => setNewChar((p) => ({ ...p, bio: e.target.value }))}
          />
          <Input
            label="Personality Traits"
            placeholder="e.g. sarcastic, loyal, funny (comma separated)"
            value={newChar.personality}
            onChange={(e) => setNewChar((p) => ({ ...p, personality: e.target.value }))}
          />
          <div className="flex gap-2 justify-end pt-2">
            <Button
              variant="secondary"
              onClick={() => { setShowCreateModal(false); setCreateError(null); }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateCharacter}
              loading={creating}
              disabled={!newChar.name.trim() || !newChar.bio.trim() || !newChar.personality.trim()}
            >
              Create Character
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
