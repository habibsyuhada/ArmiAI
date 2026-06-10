export interface PersonaData {
  name: string
  bio: string
  personality: string[]
  avatarUrl?: string
}

export interface WorldData {
  title: string
  scenario: string
  fandom?: string
  description: string
}

export interface CharacterData {
  id: string
  name: string
  bio: string
  personality: string
  avatarUrl: string | null
  relationshipLevel: number
  isFollower: boolean
}

export interface PostData {
  id: string
  content: string
  authorType: "USER" | "AI"
  authorName: string
  authorAvatar: string | null
  userId: string | null
  characterId: string | null
  worldId: string
  likes: number
  parentId: string | null
  createdAt: string
  likedByUser?: boolean
}

export interface EventData {
  id: string
  type: string
  title: string
  description: string
  createdAt: string
}
