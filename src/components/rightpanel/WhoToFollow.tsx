"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/Card"
import { Avatar } from "@/components/ui/Avatar"
import { Badge } from "@/components/ui/Badge"
import { CharacterData } from "@/types"

interface WhoToFollowProps {
  worldId: string
}

export function WhoToFollow({ worldId }: WhoToFollowProps) {
  const [characters, setCharacters] = useState<CharacterData[]>([])
  const [loading, setLoading] = useState(true)
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    setLoading(true)
    fetch(`/api/characters?worldId=${worldId}`)
      .then((r) => r.json())
      .then((data) => {
        const chars = Array.isArray(data) ? data : []
        const nonFollowers = chars.filter((c: CharacterData) => !c.isFollower)
        setCharacters(nonFollowers.slice(0, 5))
      })
      .catch(() => setCharacters([]))
      .finally(() => setLoading(false))
  }, [worldId])

  async function handleFollow(charId: string) {
    setFollowingIds((prev) => new Set(prev).add(charId))

    await fetch("/api/characters/follower", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ characterIds: [charId] }),
    })

    setCharacters((prev) => prev.filter((c) => c.id !== charId))
  }

  if (loading) {
    return (
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-3 text-gray-100">Who to follow</h3>
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-8 h-8 bg-dark-700/60 rounded-full" />
              <div className="flex-1">
                <div className="h-3 bg-dark-700/60 rounded w-2/3 mb-1.5" />
                <div className="h-2 bg-dark-700/60 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  if (characters.length === 0) return null

  return (
    <Card className="p-4">
      <h3 className="text-sm font-bold mb-3 text-gray-100 flex items-center gap-2">
        <svg className="w-4 h-4 text-accent-light" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        Who to follow
      </h3>
      <div className="space-y-3">
        {characters.map((char) => {
          let traits: string[] = []
          try {
            traits = JSON.parse(char.personality)
          } catch {
            traits = [char.personality]
          }

          const isFollowing = followingIds.has(char.id)

          return (
            <div key={char.id} className="flex items-start gap-3 p-2 -mx-2 rounded-lg hover:bg-dark-700/30 transition-all duration-200">
              <Avatar name={char.name} src={char.avatarUrl} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-200 truncate">{char.name}</p>
                <p className="text-xs text-gray-500 truncate">{char.bio}</p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {traits.slice(0, 2).map((trait) => (
                    <Badge key={trait} variant="default" className="text-[10px] py-0">{trait}</Badge>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleFollow(char.id)}
                disabled={isFollowing}
                className={`shrink-0 mt-0.5 px-3 py-1 text-xs font-medium rounded-full transition-all duration-200 ${
                  isFollowing
                    ? "bg-accent/20 text-accent cursor-default"
                    : "bg-accent text-white hover:bg-accent-light active:scale-95"
                }`}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
