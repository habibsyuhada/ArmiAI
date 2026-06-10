"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { ComposeBox } from "./ComposeBox"
import { PostCard } from "./PostCard"
import { PostSkeleton } from "@/components/ui/Skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { PostData } from "@/types"
import { useInfiniteScroll } from "@/lib/hooks"
import { useProactivePolling, ProactiveAction } from "@/lib/useProactivePolling"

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
  const loadingRef = useRef(false)
  const worldIdRef = useRef(worldId)
  const [liveIndicator, setLiveIndicator] = useState(false)

  useEffect(() => {
    worldIdRef.current = worldId
  }, [worldId])

  const loadPosts = useCallback(async (reset = false) => {
    if (loadingRef.current && !reset) return
    loadingRef.current = true
    setLoading(true)

    try {
      const params = new URLSearchParams({ worldId: worldIdRef.current, limit: "20" })
      if (!reset && cursorRef.current) params.set("cursor", cursorRef.current)

      const res = await fetch("/api/posts?" + params.toString())
      const data = await res.json()

      if (reset) {
        setPosts(data.posts)
      } else {
        setPosts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id))
          const newPosts = (data.posts as PostData[]).filter((p: PostData) => !existingIds.has(p.id))
          return [...prev, ...newPosts]
        })
      }
      cursorRef.current = data.nextCursor
      setHasMore(data.nextCursor !== null)
    } catch (err) {
      console.error("Failed to load posts:", err)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [])

  // Initial load when world changes
  useEffect(() => {
    cursorRef.current = null
    setHasMore(true)
    setPosts([])
    loadPosts(true)
  }, [worldId, loadPosts])

  // NPC activity seeding on mount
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
          setTimeout(() => loadPosts(true), 800)
        }
      })
      .catch(() => {})
      .finally(() => setNpcLoading(false))
  }, [worldId, loadPosts])

  // Manual AI trigger
  const [manualTriggering, setManualTriggering] = useState(false)

  async function handleManualTrigger() {
    if (manualTriggering) return
    setManualTriggering(true)
    setProactiveNotification("Waking up the AI characters...")
    try {
      const [activityRes, proactiveRes] = await Promise.all([
        fetch("/api/ai/activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ worldId }),
        }),
        fetch("/api/ai/proactive", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ worldId }),
        }),
      ])
      const [activityData, proactiveData] = await Promise.all([
        activityRes.json(),
        proactiveRes.json(),
      ])
      const totalActions =
        (activityData.generated?.length || 0) + (proactiveData.actions?.length || 0)
      if (totalActions > 0) {
        setProactiveNotification(`AI generated ${totalActions} new action${totalActions > 1 ? "s" : ""}!`)
      } else {
        setProactiveNotification("AI characters are resting... try again later.")
      }
      setTimeout(() => setProactiveNotification(null), 4000)
      setTimeout(() => loadPosts(true), 1500)
    } catch {
      setProactiveNotification("Failed to trigger AI.")
      setTimeout(() => setProactiveNotification(null), 3000)
    } finally {
      setManualTriggering(false)
    }
  }

  // Proactive polling — fires every 60s
  const { isPolling, newContentCount } = useProactivePolling({
    worldId,
    intervalMs: 60 * 1000,
    onActions: useCallback((actions: ProactiveAction[]) => {
      const action = actions[0]
      if (action.type === "dm") {
        setProactiveNotification(action.characterName + " sent you a message!")
      } else if (action.type === "comment") {
        setProactiveNotification(action.characterName + " commented on a post!")
      } else {
        setProactiveNotification(action.characterName + " posted something new!")
      }
      setTimeout(() => setProactiveNotification(null), 4000)
      // Reload after a short delay for AI generation to complete
      setTimeout(() => loadPosts(true), 1500)
    }, [loadPosts]),
  })

  // Continuous auto-refresh: silently check for new posts every 15 seconds
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const params = new URLSearchParams({ worldId: worldIdRef.current, limit: "5" })
        const res = await fetch("/api/posts?" + params.toString())
        const data = await res.json()
        const freshPosts = data.posts as PostData[]
        if (freshPosts.length === 0) return

        setPosts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id))
          const trulyNew = freshPosts.filter((p) => !existingIds.has(p.id))
          if (trulyNew.length === 0) return prev
          // Prepend new posts, keep cursor logic intact
          setLiveIndicator(true)
          setTimeout(() => setLiveIndicator(false), 2000)
          return [...trulyNew, ...prev]
        })
      } catch (_) { /* silent */ }
    }, 15000)
    return () => clearInterval(timer)
  }, [worldId])

  const loadMore = useCallback(() => {
    if (!loadingRef.current && hasMore) {
      loadPosts(false)
    }
  }, [hasMore, loadPosts])

  const { sentinelRef } = useInfiniteScroll({
    loading,
    hasMore,
    onLoadMore: loadMore,
  })

  function handlePostCreated() {
    setTimeout(() => loadPosts(true), 2500)
    setTimeout(() => loadPosts(true), 6000)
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
    setTimeout(() => loadPosts(true), 2500)
    setTimeout(() => loadPosts(true), 6000)
  }

  const hasNewContent = newContentCount > 0 && !proactiveNotification

  return (
    <div className="px-4 py-3">
      {/* Proactive notification toast */}
      {proactiveNotification && (
        <div className="fixed top-20 right-4 z-50 animate-slideIn">
          <div className="bg-accent/20 border border-accent/30 backdrop-blur-xl rounded-xl px-4 py-3 shadow-glow">
            <div className="flex items-center gap-2">
              <span className="text-lg">{proactiveNotification.includes("message") ? "📩" : proactiveNotification.includes("commented") ? "💬" : "✨"}</span>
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
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">Timeline</p>
              {liveIndicator && (
                <span className="inline-flex items-center gap-1 text-[10px] text-green-400 font-medium">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  new posts
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasNewContent && (
              <span className="text-[10px] bg-accent/20 text-accent-light px-2 py-1 rounded-full">
                +{newContentCount} new
              </span>
            )}
            <button
              onClick={handleManualTrigger}
              disabled={manualTriggering}
              className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-full border border-accent/30 bg-accent/10 text-accent-light hover:bg-accent/20 hover:border-accent/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Trigger AI characters to post, comment, or DM"
            >
              {manualTriggering ? (
                <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <span>⚡</span>
              )}
              {manualTriggering ? "Triggering..." : "Spark AI"}
            </button>
            {(npcLoading || isPolling) && (
              <span className="text-xs text-gray-400 flex items-center gap-2 bg-dark-800/60 px-3 py-2 rounded-full border border-glass backdrop-blur-sm">
                <svg className="animate-spin h-3 w-3 text-accent" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {isPolling ? "AI is active..." : "NPCs are posting..."}
              </span>
            )}
          </div>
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

          <div ref={sentinelRef} className="h-4" />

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

          {!loading && hasMore && (
            <button
              onClick={loadMore}
              className="w-full py-3 text-sm text-accent-light hover:text-accent hover:bg-dark-800/40 transition-all duration-200 rounded-lg"
            >
              Load more
            </button>
          )}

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
