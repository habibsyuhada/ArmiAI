"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card } from "@/components/ui/Card"
import { Avatar } from "@/components/ui/Avatar"
import { Button } from "@/components/ui/Button"
import { useEnergy } from "@/hooks/useEnergy"
import { useToast } from "@/components/ui/Toast"

interface Character {
  id: string
  name: string
  avatarUrl: string | null
  personality: string
}

interface Conversation {
  character: Character
  lastMessage: string | null
  lastMessageAt: string | null
  senderType: string | null
}

interface Message {
  id: string
  content: string
  senderType: string
  createdAt: string
}

interface MessagesClientProps {
  worldId: string
  worldTitle: string
}

export function MessagesClient({ worldId, worldTitle }: MessagesClientProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { energy, updateEnergy } = useEnergy()
  const { addToast } = useToast()

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages?worldId=${worldId}`)
      const data = await res.json()
      setConversations(data.conversations || [])
    } catch (error) {
      console.error("Failed to load conversations:", error)
    } finally {
      setLoading(false)
    }
  }, [worldId])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  const loadMessages = useCallback(async (characterId: string) => {
    try {
      const res = await fetch(`/api/messages/${characterId}?worldId=${worldId}`)
      const data = await res.json()
      setMessages(data.messages || [])
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100)
    } catch (error) {
      console.error("Failed to load messages:", error)
    }
  }, [worldId])

  function selectCharacter(character: Character) {
    setSelectedCharacter(character)
    loadMessages(character.id)
  }

  async function handleSend() {
    if (!newMessage.trim() || !selectedCharacter || sending) return
    if (energy <= 0) {
      addToast("No energy left! Wait until tomorrow for a refill.", "error")
      return
    }

    setSending(true)
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: newMessage.trim(),
          characterId: selectedCharacter.id,
          worldId,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        if (data.energy !== undefined) updateEnergy(data.energy)
        throw new Error(data.error || "Failed to send message")
      }

      const data = await res.json()
      if (data.energy !== undefined) updateEnergy(data.energy)

      setMessages((prev) => [
        ...prev,
        { id: data.userMessage.id, content: data.userMessage.content, senderType: "USER", createdAt: data.userMessage.createdAt },
        { id: data.aiMessage.id, content: data.aiMessage.content, senderType: "AI", createdAt: data.aiMessage.createdAt },
      ])
      setNewMessage("")
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100)

      // Update conversation list
      loadConversations()
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to send message", "error")
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function getPersonalityTraits(personality: string): string[] {
    try {
      return JSON.parse(personality)
    } catch {
      return []
    }
  }

  return (
    <div className="px-4 py-3 h-[calc(100vh-5rem)]">
      <div className="sticky top-0 z-10 bg-dark-950/80 backdrop-blur-heavy border-b border-glass -mx-4 px-4 py-3 mb-4">
        <h1 className="text-lg font-bold text-gray-100">Messages</h1>
        <p className="text-xs text-gray-500">{worldTitle}</p>
      </div>

      <div className="flex gap-4 h-[calc(100%-5rem)]">
        {/* Conversations List */}
        <div className="w-80 flex-shrink-0 overflow-y-auto space-y-2">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="p-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-dark-700/60 rounded-full" />
                  <div className="flex-1">
                    <div className="h-3 bg-dark-700/60 rounded w-1/3 mb-2" />
                    <div className="h-2 bg-dark-700/60 rounded w-2/3" />
                  </div>
                </div>
              </Card>
            ))
          ) : conversations.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="text-gray-400 text-sm">No conversations yet</p>
              <p className="text-gray-500 text-xs mt-1">Start chatting with your followers!</p>
            </Card>
          ) : (
            conversations.map((conv) => (
              <Card
                key={conv.character.id}
                className={`p-3 cursor-pointer transition-all duration-200 ${
                  selectedCharacter?.id === conv.character.id
                    ? "bg-accent/10 border-accent/30"
                    : "hover:bg-dark-700/30"
                }`}
                onClick={() => selectCharacter(conv.character)}
              >
                <div className="flex items-center gap-3">
                  <Avatar name={conv.character.name} src={conv.character.avatarUrl} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-gray-100 truncate">{conv.character.name}</span>
                      {conv.lastMessageAt && (
                        <span className="text-[10px] text-gray-500">
                          {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                    </div>
                    {conv.lastMessage ? (
                      <p className="text-xs text-gray-400 truncate mt-0.5">
                        {conv.senderType === "USER" ? "You: " : ""}{conv.lastMessage}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 italic mt-0.5">Start a conversation...</p>
                    )}
                    <div className="flex gap-1 mt-1">
                      {getPersonalityTraits(conv.character.personality).slice(0, 2).map((trait) => (
                        <span key={trait} className="text-[9px] px-1.5 py-0.5 rounded-full bg-dark-700/60 text-gray-400">
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedCharacter ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center gap-3 p-3 border-b border-glass bg-dark-900/60 rounded-t-xl">
                <Avatar name={selectedCharacter.name} src={selectedCharacter.avatarUrl} size="sm" />
                <div>
                  <span className="font-semibold text-sm text-gray-100">{selectedCharacter.name}</span>
                  <div className="flex gap-1">
                    {getPersonalityTraits(selectedCharacter.personality).slice(0, 3).map((trait) => (
                      <span key={trait} className="text-[9px] px-1.5 py-0.5 rounded-full bg-dark-700/60 text-gray-400">
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="text-4xl mb-3">💬</div>
                    <p className="text-gray-400 text-sm">Start a conversation with {selectedCharacter.name}</p>
                    <p className="text-gray-500 text-xs mt-1">Send a message to begin chatting!</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.senderType === "USER" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                          msg.senderType === "USER"
                            ? "bg-accent/20 text-gray-100 rounded-br-md"
                            : "bg-dark-700/60 text-gray-200 rounded-bl-md"
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className="text-[10px] text-gray-500 mt-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-glass bg-dark-900/60 rounded-b-xl">
                <div className="flex gap-2">
                  <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={energy > 0 ? `Message ${selectedCharacter.name}...` : "No energy left!"}
                    disabled={energy <= 0 || sending}
                    className="flex-1 bg-dark-800/60 border border-glass rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500/70 focus:outline-none focus:ring-1 focus:ring-accent/40 focus:border-accent/30 transition-all duration-200 disabled:opacity-50"
                  />
                  <Button onClick={handleSend} disabled={!newMessage.trim() || energy <= 0 || sending} loading={sending}>
                    Send
                  </Button>
                </div>
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                  <span>⚡</span>
                  <span className={energy > 5 ? "text-green-400" : energy > 0 ? "text-amber-400" : "text-red-400"}>
                    {energy} energy remaining
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl mb-4">💬</div>
                <p className="text-gray-400 text-lg font-medium">Select a conversation</p>
                <p className="text-gray-500 text-sm mt-1">Choose a character from the list to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
