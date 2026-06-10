import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { consumeEnergy } from "@/lib/energy"
import { generateAIResponse } from "@/lib/ai"
import { awardXP } from "@/lib/xp"
import { getLanguageName } from "@/lib/prompts"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const worldId = searchParams.get("worldId")

  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  // Get unique characters the user has messaged with
  const conversations = await prisma.message.findMany({
    where: {
      worldId,
      OR: [
        { userId: session.user.id },
        { character: { worldId } },
      ],
    },
    include: {
      character: { select: { id: true, name: true, avatarUrl: true, personality: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Group by character and get last message
  const conversationMap = new Map()
  for (const msg of conversations) {
    if (!conversationMap.has(msg.characterId)) {
      conversationMap.set(msg.characterId, {
        character: msg.character,
        lastMessage: msg.content,
        lastMessageAt: msg.createdAt.toISOString(),
        senderType: msg.senderType,
      })
    }
  }

  // Also include follower characters who haven't been messaged yet
  const followerChars = await prisma.character.findMany({
    where: { worldId, isFollower: true },
    select: { id: true, name: true, avatarUrl: true, personality: true },
  })

  for (const char of followerChars) {
    if (!conversationMap.has(char.id)) {
      conversationMap.set(char.id, {
        character: char,
        lastMessage: null,
        lastMessageAt: null,
        senderType: null,
      })
    }
  }

  return NextResponse.json({
    conversations: Array.from(conversationMap.values()),
  })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { content, characterId, worldId } = body

  if (!content?.trim() || !characterId || !worldId) {
    return NextResponse.json({ error: "content, characterId, and worldId required" }, { status: 400 })
  }

  const energyResult = await consumeEnergy(session.user.id, "message")
  if (!energyResult.success) {
    return NextResponse.json({ error: energyResult.error, energy: energyResult.energy }, { status: 400 })
  }

  // Save user message
  const userMessage = await prisma.message.create({
    data: {
      content: content.trim(),
      senderType: "USER",
      userId: session.user.id,
      characterId,
      worldId,
    },
  })

  // Get character info for AI response
  const character = await prisma.character.findUnique({
    where: { id: characterId },
    include: { world: { select: { language: true } } },
  })

  if (!character) {
    return NextResponse.json({ error: "Character not found" }, { status: 404 })
  }

  // Get recent conversation context
  const recentMessages = await prisma.message.findMany({
    where: {
      characterId,
      worldId,
      OR: [
        { userId: session.user.id },
        { senderType: "AI" },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  })

  const conversationContext = recentMessages
    .reverse()
    .map((m) => `${m.senderType === "USER" ? "User" : character.name}: ${m.content}`)
    .join("\n")

  // Generate AI response with world language
  const personality = JSON.parse(character.personality) as string[]
  const worldLanguage = getLanguageName(character.world.language)
  const systemPrompt = `You are ${character.name}. ${character.bio}
Personality traits: ${personality.join(", ")}.
You are having a private DM conversation with the user. Stay in character.
Respond naturally and conversationally. Keep responses under 200 characters.
Write ALL your responses in ${worldLanguage}.`

  const aiResponse = await generateAIResponse(
    systemPrompt,
    `Previous conversation:\n${conversationContext}\n\nUser just said: ${content.trim()}\n\nRespond as ${character.name}:`
  )

  // Save AI response
  const aiMessage = await prisma.message.create({
    data: {
      content: aiResponse,
      senderType: "AI",
      characterId,
      worldId,
    },
  })

  // Update character last active
  await prisma.character.update({
    where: { id: characterId },
    data: { lastActiveAt: new Date() },
  })

  const xpResult = await awardXP(session.user.id, "message")

  return NextResponse.json({
    userMessage: {
      id: userMessage.id,
      content: userMessage.content,
      senderType: "USER",
      createdAt: userMessage.createdAt.toISOString(),
    },
    aiMessage: {
      id: aiMessage.id,
      content: aiMessage.content,
      senderType: "AI",
      characterName: character.name,
      createdAt: aiMessage.createdAt.toISOString(),
    },
    energy: energyResult.energy,
    xp: xpResult,
  })
}
