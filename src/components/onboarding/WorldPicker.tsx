"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Textarea"
import { Card } from "@/components/ui/Card"
import { Select } from "@/components/ui/Select"

const LANGUAGE_OPTIONS = [
  { value: "en", label: "🇬🇧 English" },
  { value: "id", label: "🇮🇩 Indonesia" },
  { value: "ja", label: "🇯🇵 日本語" },
  { value: "ko", label: "🇰🇷 한국어" },
  { value: "zh", label: "🇨🇳 中文" },
  { value: "es", label: "🇪🇸 Español" },
  { value: "fr", label: "🇫🇷 Français" },
  { value: "de", label: "🇩🇪 Deutsch" },
  { value: "pt", label: "🇧🇷 Português" },
  { value: "ar", label: "🇸🇦 العربية" },
  { value: "hi", label: "🇮🇳 हिन्दी" },
  { value: "th", label: "🇹🇭 ไทย" },
  { value: "vi", label: "🇻🇳 Tiếng Việt" },
  { value: "ms", label: "🇲🇾 Melayu" },
]

const PRESETS = [
  {
    title: "Hogwarts School",
    scenario: "Harry Potter universe",
    fandom: "Harry Potter",
    description: "A magical school where students learn spells, brew potions, and uncover mysteries.",
    icon: "⚡",
  },
  {
    title: "Cyberpunk 2077",
    scenario: "Night City dystopia",
    fandom: "Cyberpunk",
    description: "A neon-lit dystopian future where corpo wars and street gangs rule.",
    icon: "🌆",
  },
  {
    title: "Middle-earth",
    scenario: "Lord of the Rings",
    fandom: "LOTR",
    description: "An epic fantasy world of elves, dwarves, hobbits, and the fight against darkness.",
    icon: "⚔️",
  },
  {
    title: "Stranger Things",
    scenario: "1980s Hawkins",
    fandom: "Stranger Things",
    description: "A small town with secret labs, supernatural forces, and a group of kids saving the world.",
    icon: "🔦",
  },
  {
    title: "Marvel Avengers",
    scenario: "Marvel Universe",
    fandom: "Marvel",
    description: "Superheroes protecting Earth from cosmic and terrestrial threats.",
    icon: "🦸",
  },
]

export function WorldPicker() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [custom, setCustom] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null)
  const [language, setLanguage] = useState("en")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!custom && selectedPreset === null) return

    setLoading(true)

    const form = new FormData(e.currentTarget)
    let data: Record<string, string> = {}

    if (!custom && selectedPreset !== null) {
      const preset = PRESETS[selectedPreset]
      data = { title: preset.title, scenario: preset.scenario, fandom: preset.fandom, description: preset.description, language }
    } else {
      data = {
        title: form.get("title") as string,
        scenario: form.get("scenario") as string,
        fandom: (form.get("fandom") as string) || "",
        description: form.get("description") as string,
        language,
      }
    }

    const res = await fetch("/api/worlds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      router.push("/onboarding/follower")
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-100 mb-1">Choose Your World</h2>
          <p className="text-sm text-gray-500">Pick a preset or create your own</p>
        </div>
        <div className="flex bg-dark-800/60 rounded-lg p-1 border border-glass">
          <button
            type="button"
            onClick={() => { setCustom(false); setSelectedPreset(null) }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${!custom ? "bg-accent text-white shadow-glow-sm" : "text-gray-400 hover:text-gray-200"}`}
          >
            Presets
          </button>
          <button
            type="button"
            onClick={() => setCustom(true)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${custom ? "bg-accent text-white shadow-glow-sm" : "text-gray-400 hover:text-gray-200"}`}
          >
            Custom
          </button>
        </div>
      </div>

      {custom ? (
        <Card className="p-6 space-y-5">
          <Input label="World Title" name="title" required placeholder="e.g. My Awesome World" />
          <Input label="Scenario" name="scenario" required placeholder="e.g. A post-apocalyptic wasteland" />
          <Input label="Fandom (optional)" name="fandom" placeholder="e.g. Star Wars, Marvel, etc." />
          <Textarea label="Description" name="description" required placeholder="Describe your world..." rows={3} />
          <Select
            label="Language"
            name="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            options={LANGUAGE_OPTIONS}
          />
        </Card>
      ) : (
        <div className="grid gap-3 mb-6">
          {PRESETS.map((preset, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedPreset(i)}
              className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                selectedPreset === i
                  ? "border-accent/40 bg-accent/10 shadow-glow-sm"
                  : "border-glass bg-dark-800/40 hover:bg-dark-700/40 hover:border-glass-hover"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{preset.icon}</span>
                <div>
                  <h3 className="font-semibold text-sm text-gray-100">{preset.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{preset.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="mb-4">
        <Select
          label="Language"
          name="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          options={LANGUAGE_OPTIONS}
        />
      </div>

      <Button type="submit" loading={loading} disabled={!custom && selectedPreset === null} className="w-full">
        Continue to Followers
        <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </Button>
    </form>
  )
}
