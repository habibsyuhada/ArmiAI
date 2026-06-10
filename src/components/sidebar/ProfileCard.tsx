"use client"

import { Avatar } from "@/components/ui/Avatar"
import { Card } from "@/components/ui/Card"
import { useUserStats } from "@/hooks/useUserStats"

interface ProfileCardProps {
  name: string
  bio: string
  avatarUrl?: string | null
}

export function ProfileCard({ name, bio, avatarUrl }: ProfileCardProps) {
  const { stats } = useUserStats()

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Avatar name={name} src={avatarUrl} size="md" showStatus status="online" />
          {stats && (
            <div className="absolute -bottom-1 -right-1 bg-accent text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-glow-sm">
              {stats.level}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm truncate text-gray-100">{name}</p>
            {stats && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/15 text-accent-light border border-accent/20">
                Lv.{stats.level}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 truncate">{bio}</p>
          {stats && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                <span>XP</span>
                <span>{stats.xpForCurrentLevel}/{stats.xpPerLevel}</span>
              </div>
              <div className="w-full h-1 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all duration-300"
                  style={{ width: `${(stats.xpForCurrentLevel / stats.xpPerLevel) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
