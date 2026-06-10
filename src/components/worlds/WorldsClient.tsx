"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { PageHeader } from "@/components/shared/PageHeader"
import { EmptyState } from "@/components/shared/EmptyState"

interface World {
  id: string
  title: string
  scenario: string
  fandom: string | null
  description: string
  isActive: boolean
  createdAt: string
  _count: { characters: number; posts: number; events: number }
}

interface WorldsClientProps {
  worlds: World[]
}

export function WorldsClient({ worlds }: WorldsClientProps) {
  const router = useRouter()

  async function activateWorld(worldId: string) {
    await fetch(`/api/worlds/${worldId}/activate`, { method: "POST" })
    router.push("/timeline")
  }

  async function deleteWorld(worldId: string) {
    if (!confirm("Delete this world? This cannot be undone.")) return
    await fetch(`/api/worlds/${worldId}`, { method: "DELETE" })
    router.refresh()
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Your Worlds"
        description="Manage your AI social media worlds"
        action={
          <Link href="/onboarding/world">
            <Button size="sm">
              <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New World
            </Button>
          </Link>
        }
      />

      {worlds.length === 0 ? (
        <EmptyState
          title="No worlds yet"
          description="Create your first world to start your AI social media adventure."
          action={
            <Link href="/onboarding/world">
              <Button>Create World</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {worlds.map((world) => (
            <Card key={world.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h3 className="font-semibold text-gray-100">{world.title}</h3>
                    {world.isActive && <Badge variant="accent">Active</Badge>}
                    {world.fandom && <Badge variant="outline">{world.fandom}</Badge>}
                  </div>
                  <p className="text-sm text-gray-400 mb-2">{world.description}</p>
                  <p className="text-xs text-gray-500">{world.scenario}</p>
                  <div className="flex gap-4 mt-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                      </svg>
                      {world._count.characters} characters
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                      </svg>
                      {world._count.posts} posts
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      {world._count.events} events
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4 flex-shrink-0">
                  <Link href={`/worlds/${world.id}`}>
                    <Button variant="ghost" size="sm">View</Button>
                  </Link>
                  {!world.isActive && (
                    <Button variant="secondary" size="sm" onClick={() => activateWorld(world.id)}>
                      Activate
                    </Button>
                  )}
                  <Button variant="danger" size="sm" onClick={() => deleteWorld(world.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
