"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card } from "@/components/ui/Card"
import { Avatar } from "@/components/ui/Avatar"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { PostData } from "@/types"
import { formatRelativeTime } from "@/lib/utils"
import { useEnergy } from "@/hooks/useEnergy"
import { useToast } from "@/components/ui/Toast"

interface PostCardProps {
  post: PostData
  onLike: (postId: string) => void
  onComment: (postId: string, content: string) => void
}

interface CommentThread {
  comment: PostData
  replies: CommentThread[]
}

export function PostCard({ post, onLike, onComment }: PostCardProps) {
  const [showComments, setShowComments] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [commentThreads, setCommentThreads] = useState<CommentThread[]>([])
  const [allComments, setAllComments] = useState<PostData[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const { energy, updateEnergy } = useEnergy()
  const { addToast } = useToast()
  const commentsFetchedRef = useRef(false)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastCountRef = useRef(0)

  // Flatten comments + replies into threads
  const buildThreads = useCallback((comments: PostData[]): CommentThread[] => {
    const map = new Map<string, CommentThread>()
    const roots: CommentThread[] = []

    // First pass: create all threads
    for (const c of comments) {
      map.set(c.id, { comment: c, replies: [] })
    }

    // Second pass: nest replies under their parents
    for (const c of comments) {
      const thread = map.get(c.id)!
      if (c.parentId && c.parentId !== post.id) {
        // This is a reply to another comment
        const parentThread = map.get(c.parentId)
        if (parentThread) {
          parentThread.replies.push(thread)
        } else {
          roots.push(thread)
        }
      } else {
        roots.push(thread)
      }
    }

    return roots
  }, [post.id])

  const fetchComments = useCallback(async () => {
    setLoadingComments(true)
    try {
      const res = await fetch("/api/posts/" + post.id + "/comment")
      const data = await res.json()
      const comments = data.posts || []
      setAllComments(comments)
      setCommentThreads(buildThreads(comments))
    } catch (err) {
      console.error("Failed to fetch comments:", err)
    } finally {
      setLoadingComments(false)
    }
  }, [post.id, buildThreads])

  // Poll for new comments every 2.5s while open
  useEffect(() => {
    if (showComments && commentsFetchedRef.current) {
      pollingRef.current = setInterval(async () => {
        try {
          const res = await fetch("/api/posts/" + post.id + "/comment")
          const data = await res.json()
          const freshComments: PostData[] = data.posts || []

          if (freshComments.length !== lastCountRef.current) {
            lastCountRef.current = freshComments.length
            setAllComments(freshComments)
            setCommentThreads(buildThreads(freshComments))
          }
        } catch (_) { /* silent */ }
      }, 2500)
    }
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current)
        pollingRef.current = null
      }
    }
  }, [showComments, post.id, buildThreads])

  async function handleLike() {
    await fetch("/api/posts/" + post.id + "/like", { method: "POST" })
    onLike(post.id)
  }

  async function handleComment() {
    if (!commentText.trim()) return
    if (energy <= 0) {
      addToast("No energy left! Wait until tomorrow for a refill.", "error")
      return
    }

    const res = await fetch("/api/posts/" + post.id + "/comment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentText.trim() }),
    })

    if (!res.ok) {
      const data = await res.json()
      if (data.energy !== undefined) updateEnergy(data.energy)
      addToast(data.error || "Failed to comment", "error")
      return
    }

    const data = await res.json()
    if (data.energy !== undefined) updateEnergy(data.energy)

    // Immediately show user's comment
    const newComment: PostData = {
      id: data.id,
      content: data.content,
      authorType: "USER",
      authorName: data.authorName,
      authorAvatar: null,
      userId: data.userId,
      characterId: null,
      worldId: post.worldId,
      likes: 0,
      parentId: replyingTo || post.id,
      createdAt: data.createdAt,
      likedByUser: false,
    }

    setAllComments((prev) => [...prev, newComment])
    setCommentThreads(buildThreads([...allComments, newComment]))
    setCommentText("")
    setReplyingTo(null)
    lastCountRef.current = allComments.length + 1

    // Notify parent for timeline reload
    onComment(post.id, data.content)
  }

  async function toggleComments() {
    const willOpen = !showComments
    setShowComments(willOpen)
    if (willOpen && !commentsFetchedRef.current) {
      commentsFetchedRef.current = true
      await fetchComments()
      lastCountRef.current = allComments.length
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleComment()
    }
  }

  // Recursive thread renderer
  function renderThread(thread: CommentThread, depth: number) {
    const isAI = thread.comment.authorType === "AI"
    return (
      <div key={thread.comment.id}>
        <div className={"flex items-start gap-2 " + (depth > 0 ? "ml-" + Math.min(depth * 4, 12) : "")}>
          <Avatar name={thread.comment.authorName || "?"} src={thread.comment.authorAvatar} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={"font-semibold text-xs " + (isAI ? "text-purple-300" : "text-accent-light")}>
                {thread.comment.authorName}
              </span>
              <Badge variant={isAI ? "default" : "accent"} className="text-[9px] py-0">
                {isAI ? "AI" : "You"}
              </Badge>
              <span className="text-[10px] text-gray-600">{formatRelativeTime(thread.comment.createdAt)}</span>
            </div>
            <p className="text-xs text-gray-300 mt-0.5 leading-relaxed">{thread.comment.content}</p>
            <button
              onClick={() => setReplyingTo(thread.comment.id)}
              className="text-[10px] text-gray-500 hover:text-accent-light mt-1 transition-colors"
            >
              Reply
            </button>
          </div>
        </div>
        {/* Render nested replies */}
        {thread.replies.length > 0 && (
          <div className="ml-4 mt-2 pl-3 border-l border-dark-700/60 space-y-2">
            {thread.replies.map((reply) => renderThread(reply, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Card className="p-4 mb-3 hover:bg-dark-700/30 transition-all duration-200">
      <div className="flex items-start gap-3">
        <Avatar name={post.authorName || "?"} src={post.authorAvatar} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-semibold text-sm text-gray-100">{post.authorName || "Unknown"}</span>
            <Badge variant={post.authorType === "AI" ? "default" : "accent"} className="text-[10px] py-0">
              {post.authorType === "AI" ? "AI" : "You"}
            </Badge>
            <span className="text-xs text-gray-600">·</span>
            <span className="text-xs text-gray-600">{formatRelativeTime(post.createdAt)}</span>
          </div>
          <p className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">{post.content}</p>
          <div className="flex items-center gap-6 mt-3">
            <button onClick={handleLike} className={"flex items-center gap-1.5 text-xs transition-all duration-200 group " + (post.likedByUser ? "text-drama" : "text-gray-500 hover:text-drama")}>
              <svg className={"w-4 h-4 transition-transform duration-200 " + (post.likedByUser ? "scale-110" : "group-hover:scale-110")} fill={post.likedByUser ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>{post.likes}</span>
            </button>
            <button onClick={toggleComments} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-accent-light transition-colors duration-200 group">
              <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>{(post as unknown as Record<string, unknown>).replyCount as number || allComments.length || 0}</span>
            </button>
            <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-viral transition-colors duration-200 group">
              <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {showComments && (
        <div className="mt-3 pl-12 border-t border-glass pt-3 space-y-3">
          {loadingComments ? (
            <div className="space-y-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-start gap-2 animate-pulse">
                  <div className="w-6 h-6 bg-dark-700/60 rounded-full" />
                  <div className="flex-1">
                    <div className="h-2 bg-dark-700/60 rounded w-1/4 mb-1" />
                    <div className="h-2 bg-dark-700/60 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : commentThreads.length === 0 ? (
            <p className="text-xs text-gray-500">No comments yet. Be the first to comment!</p>
          ) : (
            <div className="space-y-3">
              {commentThreads.map((thread) => renderThread(thread, 0))}
            </div>
          )}

          {/* Reply indicator */}
          {replyingTo && (
            <div className="flex items-center gap-2 text-[10px] text-accent-light">
              <span>Replying to comment</span>
              <button onClick={() => setReplyingTo(null)} className="text-gray-500 hover:text-gray-300 underline">cancel</button>
            </div>
          )}

          <div className="flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={energy > 0 ? "Write a comment... (Ctrl+Enter to send)" : "No energy left!"}
              disabled={energy <= 0}
              className="flex-1 bg-dark-800/60 border border-glass rounded-lg px-3 py-2 text-xs text-gray-100 placeholder-gray-500/70 focus:outline-none focus:ring-1 focus:ring-accent/40 focus:border-accent/30 transition-all duration-200 disabled:opacity-50"
              maxLength={150}
            />
            <Button onClick={handleComment} disabled={!commentText.trim() || energy <= 0} size="sm">
              Send
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
