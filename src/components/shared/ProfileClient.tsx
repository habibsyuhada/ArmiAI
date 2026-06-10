"use client"

import { Card } from "@/components/ui/Card"
import { Avatar } from "@/components/ui/Avatar"
import { Badge } from "@/components/ui/Badge"
import { PageHeader } from "@/components/shared/PageHeader"
import { AchievementsList } from "@/components/profile/AchievementsList"
import { useUserStats } from "@/hooks/useUserStats"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"

interface ProfileClientProps {
  persona: {
    name: string
    bio: string
    personality: string[]
    avatarUrl: string | null
  } | null
  worlds: { id: string; title: string; scenario: string; _count: { characters: number; posts: number } }[]
  totalPosts: number
}

export function ProfileClient({ persona, worlds, totalPosts }: ProfileClientProps) {
  const router = useRouter()
  const { stats } = useUserStats()

  return (
    <div>
      <PageHeader title="Profile" />

      {persona && (
        <Card className="p-6 mb-6" variant="elevated">
          <div className="flex items-center gap-4 mb-5">
            <div className="relative">
              <Avatar name={persona.name} src={persona.avatarUrl} size="xl" showStatus status="online" />
              {stats && (
                <div className="absolute -bottom-1 -right-1 bg-accent text-white text-sm font-bold px-2 py-0.5 rounded-full shadow-glow">
                  {stats.level}
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-100">{persona.name}</h2>
                {stats && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent/15 text-accent-light border border-accent/20">
                    Level {stats.level}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400 mt-0.5">{persona.bio}</p>
            </div>
          </div>

          {stats && (
            <div className="mb-5 p-3 rounded-xl bg-dark-700/30 border border-glass">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span>Experience Points</span>
                <span>{stats.xpForCurrentLevel} / {stats.xpPerLevel} XP</span>
              </div>
              <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent to-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${(stats.xpForCurrentLevel / stats.xpPerLevel) * 100}%` }}
                />
              </div>
              <p className="text-[10px] text-gray-500 mt-1">{stats.xpToNextLevel} XP to next level</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-5">
            {persona.personality.map((trait: string) => (
              <Badge key={trait} variant="accent">{trait}</Badge>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-3">
            <div className="text-center p-3 rounded-xl bg-dark-700/30 border border-glass">
              <p className="text-2xl font-bold text-gradient">{stats?.xp || 0}</p>
              <p className="text-xs text-gray-500 mt-1">Total XP</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-dark-700/30 border border-glass">
              <p className="text-2xl font-bold text-gradient">{totalPosts}</p>
              <p className="text-xs text-gray-500 mt-1">Posts</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-dark-700/30 border border-glass">
              <p className="text-2xl font-bold text-gradient">{worlds.length}</p>
              <p className="text-xs text-gray-500 mt-1">Worlds</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-dark-700/30 border border-glass">
              <p className="text-2xl font-bold text-gradient">
                {worlds.reduce((sum, w) => sum + w._count.characters, 0)}
              </p>
              <p className="text-xs text-gray-500 mt-1">Characters</p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <AchievementsList />

        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-100">Your Worlds</h3>
          <div className="space-y-3">
            {worlds.map((world) => (
              <Card key={world.id} hover className="p-4" onClick={async () => {
                await fetch(`/api/worlds/${world.id}/activate`, { method: "POST" })
                router.push("/timeline")
              }}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-gray-100">{world.title}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">{world.scenario}</p>
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                      </svg>
                      {world._count.characters}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                      </svg>
                      {world._count.posts}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {worlds.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No worlds yet</p>
              <Link href="/onboarding/world">
                <Button>
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Create Your First World
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
