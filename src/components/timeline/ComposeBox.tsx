"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { useToast } from "@/components/ui/Toast"
import { useEnergy } from "@/hooks/useEnergy"

interface ComposeBoxProps {
  worldId: string
  onPostCreated: () => void
}

export function ComposeBox({ worldId, onPostCreated }: ComposeBoxProps) {
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { addToast } = useToast()
  const { energy, updateEnergy } = useEnergy()

  const MAX_CHARS = 500
  const charCount = content.length
  const charPercent = (charCount / MAX_CHARS) * 100

  const getCharCountColor = () => {
    if (charPercent >= 96) return "text-drama"
    if (charPercent >= 80) return "text-amber-400"
    return "text-gray-500"
  }

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = "auto"
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
  }, [])

  useEffect(() => {
    adjustHeight()
  }, [content, adjustHeight])

  async function handleSubmit() {
    if (!content.trim()) return
    if (energy <= 0) {
      addToast("No energy left! Wait until tomorrow for a refill.", "error")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim(), worldId }),
      })

      if (!res.ok) {
        const data = await res.json()
        if (data.energy !== undefined) {
          updateEnergy(data.energy)
        }
        throw new Error(data.error || "Failed to post")
      }

      const data = await res.json()
      if (data.energy !== undefined) {
        updateEnergy(data.energy)
      }

      setContent("")
      addToast("Post created! AI characters are reacting...", "success")
      onPostCreated()
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to create post", "error")
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <Card className="p-4 mb-4">
      <textarea
        ref={textareaRef}
        placeholder="What's on your mind? (Ctrl+Enter to post)"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        maxLength={MAX_CHARS}
        rows={2}
        className="w-full bg-transparent text-sm text-gray-100 placeholder-gray-500/60 resize-none focus:outline-none leading-relaxed"
      />
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-glass">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="relative w-5 h-5">
              <svg className="w-5 h-5 -rotate-90" viewBox="0 0 20 20">
                <circle
                  cx="10"
                  cy="10"
                  r="8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-dark-700"
                />
                <circle
                  cx="10"
                  cy="10"
                  r="8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray={`${charPercent * 0.5} 100`}
                  className={`${getCharCountColor()} transition-colors duration-200`}
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className={`text-xs ${getCharCountColor()} transition-colors duration-200`}>{charCount}/{MAX_CHARS}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span>⚡</span>
            <span className={energy > 5 ? "text-green-400" : energy > 0 ? "text-amber-400" : "text-red-400"}>
              {energy} energy
            </span>
          </div>
        </div>
        <Button onClick={handleSubmit} loading={loading} disabled={!content.trim() || charCount > MAX_CHARS || energy <= 0} size="sm">
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          Post
        </Button>
      </div>
    </Card>
  )
}
