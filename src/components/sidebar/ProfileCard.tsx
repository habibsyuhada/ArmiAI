"use client"

import { Avatar } from "@/components/ui/Avatar"
import { Card } from "@/components/ui/Card"

interface ProfileCardProps {
  name: string
  bio: string
  avatarUrl?: string | null
}

export function ProfileCard({ name, bio, avatarUrl }: ProfileCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <Avatar name={name} src={avatarUrl} size="md" showStatus status="online" />
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate text-gray-100">{name}</p>
          <p className="text-xs text-gray-500 truncate">{bio}</p>
        </div>
      </div>
    </Card>
  )
}
