import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateAIResponse } from "@/lib/ai"
import { getLanguageName } from "@/lib/prompts"

const MAX_RETRIES = 3

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { worldId } = await req.json()
  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  const world = await prisma.world.findFirst({
    where: { id: worldId, userId: session.user.id },
  })
  if (!world) return NextResponse.json({ error: "World not found" }, { status: 404 })

  // Get existing character names to avoid duplicates
  const existingChars = await prisma.character.findMany({
    where: { worldId },
    select: { name: true },
  })
  const existingNames = existingChars.map((c) => c.name)

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const prompt = `World: ${world.title} — ${world.scenario}
${world.fandom ? `Fandom: ${world.fandom}` : ""}
${existingNames.length > 0 ? `Existing characters (DO NOT use these names): ${existingNames.join(", ")}` : "No existing characters yet."}

Generate ONE unique character for this social media world. Output JSON:
{ "name": "...", "bio": "...", "personality": ["trait1", "trait2", "trait3"] }

Rules:
- Name must be completely unique and NOT in the existing list above
- Bio should be 1-2 sentences, written in ${getLanguageName(world.language)}
- Personality should be 2-3 distinct traits
- The character should fit naturally into this world
- Be creative — make them interesting and memorable

Output ONLY valid JSON, nothing else.`

    const result = await generateAIResponse(
      "You generate JSON character data. Output only valid JSON, no markdown, no explanation.",
      prompt
    )

    try {
      // Try to extract JSON from the response (handle potential markdown wrapping)
      let jsonStr = result.trim()
      const jsonMatch = jsonStr.match(/\{[\s\S]*\}/)
      if (!jsonMatch) continue
      jsonStr = jsonMatch[0]

      const parsed = JSON.parse(jsonStr)
      const name = parsed.name?.trim()
      const bio = parsed.bio?.trim()
      const personality = Array.isArray(parsed.personality)
        ? parsed.personality
        : typeof parsed.personality === "string"
          ? parsed.personality.split(",").map((t: string) => t.trim())
          : []

      if (!name || !bio || personality.length === 0) continue

      // Double-check duplicate in DB (case-sensitive)
      const duplicate = await prisma.character.findFirst({
        where: { worldId, name },
      })
      if (duplicate) continue

      // Also check against names from this batch to be extra safe
      if (existingNames.some((n) => n.toLowerCase() === name.toLowerCase())) continue

      return NextResponse.json({ name, bio, personality })
    } catch {
      continue
    }
  }

  return NextResponse.json(
    { error: "Failed to generate a unique character. Try again." },
    { status: 500 }
  )
}
