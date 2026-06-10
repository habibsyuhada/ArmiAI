"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Textarea"
import { Card } from "@/components/ui/Card"

const TRAITS = [
  "Funny", "Sarcastic", "Kind", "Dramatic", "Chill",
  "Ambitious", "Loyal", "Rebellious", "Romantic", "Mysterious",
  "Energetic", "Thoughtful", "Bold", "Creative", "Witty",
]

export function PersonaForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [selectedTraits, setSelectedTraits] = useState<string[]>([])

  function toggleTrait(trait: string) {
    setSelectedTraits((prev) =>
      prev.includes(trait) ? prev.filter((t) => t !== trait) : [...prev, trait]
    )
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (selectedTraits.length === 0) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/persona", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        bio: form.get("bio"),
        personality: selectedTraits,
        avatarUrl: form.get("avatarUrl") || undefined,
      }),
    })

    if (res.ok) {
      router.push("/onboarding/world")
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-100 mb-1">Your Identity</h2>
          <p className="text-sm text-gray-500">Create your digital persona</p>
        </div>
        <Input label="Your Name" name="name" required placeholder="Enter your persona name" />
        <Textarea label="Bio" name="bio" required maxLength={500} placeholder="Tell the world about yourself..." rows={3} />
        <Input label="Avatar URL (optional)" name="avatarUrl" placeholder="https://example.com/avatar.jpg" />
      </Card>
      <Card className="p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-1">Personality Traits</label>
          <p className="text-xs text-gray-500">Select at least 2 traits that define you</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {TRAITS.map((trait) => (
            <button
              key={trait}
              type="button"
              onClick={() => toggleTrait(trait)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                selectedTraits.includes(trait)
                  ? "bg-accent/20 text-accent-light border border-accent/30 shadow-glow-sm"
                  : "bg-dark-700/40 text-gray-400 hover:bg-dark-600/40 hover:text-gray-300 border border-glass"
              }`}
            >
              {trait}
            </button>
          ))}
        </div>
        {selectedTraits.length > 0 && (
          <p className="text-xs text-gray-500 mt-3">
            {selectedTraits.length} trait{selectedTraits.length !== 1 ? "s" : ""} selected
          </p>
        )}
      </Card>
      <Button type="submit" loading={loading} disabled={selectedTraits.length < 2} className="w-full">
        Continue to World
        <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </Button>
    </form>
  )
}
