import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateAIResponse } from "@/lib/ai"
import { buildPostPrompt, buildCommentPrompt, buildEventPrompt } from "@/lib/prompts"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { type, worldId } = await req.json()

  if (type === "generate-npc-posts") {
    const characters = await prisma.character.findMany({
      where: { worldId, isFollower: true },
      take: 3,
    })

    const world = await prisma.world.findUnique({ where: { id: worldId } })
    if (!world) return NextResponse.json({ error: "World not found" }, { status: 404 })

    const generated: { name: string; content: string }[] = []

    for (const char of characters) {
      const personality = (() => {
        try { return JSON.parse(char.personality).join(", ") }
        catch { return char.personality }
      })()

      const prompt = buildPostPrompt(
        char.name,
        personality,
        char.bio,
        world.scenario,
        char.relationshipLevel,
        world.language
      )

      const content = await generateAIResponse(
        "You are an AI generating social media posts. Output only the post text.",
        prompt
      )

      if (content) {
        await prisma.post.create({
          data: {
            content,
            authorType: "AI",
            characterId: char.id,
            worldId,
          },
        })
        generated.push({ name: char.name, content })
      }
    }

    return NextResponse.json({ generated })
  }

  if (type === "generate-comment") {
    const { postId, characterId } = await req.json()

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { character: true, user: true },
    })
    const character = await prisma.character.findUnique({
      where: { id: characterId },
    })

    if (!post || !character) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 })
    }

    const world = await prisma.world.findUnique({ where: { id: post.worldId } })

    const authorName = post.authorType === "USER" ? post.user?.name : post.character?.name
    const personality = (() => {
      try { return JSON.parse(character.personality).join(", ") }
      catch { return character.personality }
    })()

    const prompt = buildCommentPrompt(
      character.name,
      personality,
      authorName || "Someone",
      post.content,
      character.relationshipLevel,
      world?.language || "en"
    )

    const content = await generateAIResponse(
      "You are an AI generating social media comments. Output only the comment text.",
      prompt
    )

    if (content) {
      await prisma.post.create({
        data: {
          content,
          authorType: "AI",
          characterId: character.id,
          worldId: post.worldId,
          parentId: postId,
        },
      })
    }

    return NextResponse.json({ comment: content })
  }

  if (type === "generate-event") {
    const world = await prisma.world.findUnique({
      where: { id: worldId },
      include: {
        characters: { where: { isFollower: true } },
      },
    })

    if (!world) return NextResponse.json({ error: "World not found" }, { status: 404 })

    const recentPosts = await prisma.post.findMany({
      where: { worldId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { user: { select: { name: true } }, character: { select: { name: true } } },
    })

    const charList = world.characters
      .map((c) => `${c.name} (${c.personality})`)
      .join(", ")

    const recentSummary = recentPosts
      .map((p) => `"${p.content}" — ${p.authorType === "USER" ? p.user?.name : p.character?.name}`)
      .join("\n")

    const prompt = buildEventPrompt(world.title, world.scenario, charList, recentSummary, world.language)

    const result = await generateAIResponse(
      "You generate JSON events. Output only valid JSON.",
      prompt
    )

    try {
      const parsed = JSON.parse(result)
      await prisma.event.create({
        data: {
          type: parsed.type.toUpperCase(),
          title: parsed.title,
          description: parsed.description,
          worldId,
        },
      })
      return NextResponse.json(parsed)
    } catch {
      return NextResponse.json({ error: "Failed to parse event" }, { status: 500 })
    }
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 })
}
