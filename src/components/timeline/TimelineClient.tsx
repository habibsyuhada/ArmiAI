"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { ComposeBox } from "./ComposeBox"
import { PostCard } from "./PostCard"
import { PostSkeleton } from "@/components/ui/Skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { PostData } from "@/types"
import { useInfiniteScroll } from "@/lib/hooks"

interface TimelineClientProps {
  worldId: string
  worldTitle: string
}

export function TimelineClient({ worldId, worldTitle }: TimelineClientProps) {
  const [posts, setPosts] = useState<PostData[]>([])
  const [loading, setLoading] = useState(true)
  const [npcLoading, setNpcLoading] = useState(false)
  const [proactiveNotification, setProactiveNotification] = useState<string | null>(null)
  const cursorRef = useRef<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const activityTriggered = useRef(false)
  const proactiveTriggered = useRef(false)

  const loadPosts = useCallback(async (reset = false) => {
    if (!reset && loading) return

    const params = new URLSearchParams({ worldId, limit: "20" })
    if (!reset && cursorRef.current) params.set("cursor", cursorRef.current)

    if (!reset) setLoading(true)

    const res = await fetch(`/api/posts?${params}`)
    const data = await res.json()

    if (reset) {
      setPosts(data.posts)
    } else {
      setPosts((prev) => [...prev, ...data.posts])
    }
    cursorRef.current = data.nextCursor
    setHasMore(data.nextCursor !== null)
    setLoading(false)
  }, [worldId, loading])

  useEffect(() => {
    loadPosts(true)
  }, [loadPosts])

  useEffect(() => {
    if (activityTriggered.current) return
    activityTriggered.current = true

    setNpcLoading(true)
    fetch("/api/ai/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ worldId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.generated && data.generated.length > 0) {
          setTimeout(() => loadPosts(true), 500)
        }
      })
      .catch(() => {})
      .finally(() => setNpcLoading(false))
  }, [worldId, loadPosts])

  // Trigger proactive activities (characters posting/DMing on their own)
  useEffect(() => {
    if (proactiveTriggered.current) return
    proactiveTriggered.current = true

    // Delay proactive actions slightly to not block initial load
    const timer = setTimeout(() => {
      fetch("/api/ai/proactive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worldId }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.actions && data.actions.length > 0) {
            // Show notification for proactive actions
            const action = data.actions[0]
            if (action.type === "dm") {
              setProactiveNotification(`${action.characterName} sent you a message!`)
            } else {
              setProactiveNotification(`${action.characterName} posted something new!`)
            }
            setTimeout(() => setProactiveNotification(null), 5000)
            setTimeout(() => loadPosts(true), 1000)
          }
        })
        .catch(() => {})
    }, 3000)

    return () => clearTimeout(timer)
  }, [worldId, loadPosts])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadPosts(false)
    }
  }, [loading, hasMore, loadPosts])

  const { sentinelRef } = useInfiniteScroll({
    loading,
    hasMore,
    onLoadMore: loadMore,
  })

  function handlePostCreated() {
    setTimeout(() => loadPosts(true), 1500)
  }

  function handleLike(postId: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likedByUser: !p.likedByUser, likes: p.likedByUser ? p.likes - 1 : p.likes + 1 }
          : p
      )
    )
  }

  function handleComment(_postId: string, _content: string) {
    setTimeout(() => loadPosts(true), 1000)
  }

  return (
    <div className="px-4 py-3">
      {/* Proactive notification */}
      {proactiveNotification && (
        <div className="fixed top-20 right-4 z-50 animate-slideIn">
          <div className="bg-accent/20 border border-accent/30 backdrop-blur-xl rounded-xl px-4 py-3 shadow-glow">
            <div className="flex items-center gap-2">
              <span className="text-lg">💬</span>
              <p className="text-sm text-gray-100">{proactiveNotification}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-10 bg-dark-950/80 backdrop-blur-heavy border-b border-glass -mx-4 px-4 py-3 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-100">{worldTitle}</h1>
            <p className="text-xs text-gray-500">Timeline</p>
          </div>
          {npcLoading && (
            <span className="text-xs text-gray-400 flex items-center gap-2 bg-dark-800/60 px-3 py-2 rounded-full border border-glass backdrop-blur-sm">
              <svg className="animate-spin h-3 w-3 text-accent" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              NPCs are posting...
            </span>
          )}
        </div>
      </div>

      <ComposeBox worldId={worldId} onPostCreated={handlePostCreated} />

      {loading && posts.length === 0 ? (
        <div>
          {Array.from({ length: 5 }).map((_, i) => (
            <PostSkeleton key={i} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="Be the first to post in this world! AI characters will react to your posts."
        />
      ) : (
        <div>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={handleLike}
              onComment={handleComment}
            />
          ))}

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="h-4" />

          {/* Loading indicator for more posts */}
          {loading && hasMore && (
            <div className="flex justify-center py-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <svg className="animate-spin h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Loading more posts...
              </div>
            </div>
          )}

          {/* Manual load more fallback */}
          {!loading && hasMore && (
            <button
              onClick={loadMore}
              className="w-full py-3 text-sm text-accent-light hover:text-accent hover:bg-dark-800/40 transition-all duration-200 rounded-lg"
            >
              Load more
            </button>
          )}

          {/* End of feed indicator */}
          {!hasMore && posts.length > 0 && (
            <div className="text-center py-6">
              <div className="inline-flex items-center gap-2 text-sm text-gray-500">
                <div className="w-8 h-px bg-gradient-to-r from-transparent to-dark-500" />
                <span>You&apos;ve reached the end of the feed</span>
                <div className="w-8 h-px bg-gradient-to-l from-transparent to-dark-500" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
