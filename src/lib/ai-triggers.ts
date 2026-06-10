import { prisma } from "./prisma"
import { generateAIResponse } from "./ai"
import { buildPostPrompt, buildNPCPostPrompt, buildCommentPrompt, buildEventPrompt } from "./prompts"

function getPersonalityString(personality: string): string {
  try {
    return JSON.parse(personality).join(", ")
  } catch {
    return personality
  }
}

export async function generateNPCActivity(worldId: string) {
  try {
    const world = await prisma.world.findUnique({
      where: { id: worldId },
      include: { characters: { where: { isFollower: true } } },
    })
    if (!world || world.characters.length === 0) return { generated: [] }

    const recentPosts = await prisma.post.findMany({
      where: { worldId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        user: { select: { name: true } },
        character: { select: { name: true } },
      },
    })

    const lastAIPost = recentPosts.find((p) => p.authorType === "AI")
    if (lastAIPost) {
      const minutesSinceLastAI = (Date.now() - lastAIPost.createdAt.getTime()) / 1000 / 60
      if (minutesSinceLastAI < 3) return { generated: [] }
    }

    const recentContext = recentPosts
      .slice(0, 5)
      .map((p) => {
        const author = p.authorType === "USER" ? p.user?.name : p.character?.name
        return `${author}: "${p.content}"`
      })
      .join("\n")

    const postCount = await prisma.post.count({ where: { worldId, authorType: "AI" } })
    const maxToGenerate = Math.min(3, Math.max(1, Math.floor(world.characters.length / 3)))
    const shouldGenerate = postCount === 0 ? maxToGenerate : Math.random() > 0.4 ? 1 : 0

    if (shouldGenerate === 0) return { generated: [] }

    const characters = world.characters
      .sort(() => Math.random() - 0.5)
      .slice(0, shouldGenerate)

    const generated: { name: string; content: string }[] = []

    for (const char of characters) {
      const personality = getPersonalityString(char.personality)
      const prompt = buildNPCPostPrompt(
        char.name,
        personality,
        char.bio,
        world.scenario,
        char.relationshipLevel,
        recentContext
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

        await prisma.character.update({
          where: { id: char.id },
          data: { lastActiveAt: new Date() },
        })

        generated.push({ name: char.name, content })
      }
    }

    return { generated }
  } catch (err) {
    console.error("NPC activity error:", err)
    return { generated: [] }
  }
}

export async function triggerAIReactions(postId: string, worldId: string) {
  try {
    const [post, characters, world] = await Promise.all([
      prisma.post.findUnique({
        where: { id: postId },
        include: { user: { select: { name: true } }, character: { select: { name: true } } },
      }),
      prisma.character.findMany({
        where: { worldId, isFollower: true },
        orderBy: { relationshipLevel: "desc" },
      }),
      prisma.world.findUnique({ where: { id: worldId } }),
    ])

    if (!post || !world || characters.length === 0) return

    const authorName = post.authorType === "USER" ? post.user?.name : post.character?.name

    const commenters = characters
      .filter((c) => c.id !== post.characterId)
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(3, characters.length))

    for (const char of commenters) {
      const personality = getPersonalityString(char.personality)
      const prompt = buildCommentPrompt(
        char.name,
        personality,
        authorName || "Someone",
        post.content,
        char.relationshipLevel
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
            characterId: char.id,
            worldId,
            parentId: postId,
          },
        })

        await prisma.character.update({
          where: { id: char.id },
          data: { lastActiveAt: new Date() },
        })
      }
    }

    await maybeGrowFollowers(worldId, characters.length)
    await maybeTriggerEvent(worldId)
  } catch (err) {
    console.error("AI reaction error:", err)
  }
}

export async function triggerAICommentReactions(commentId: string, worldId: string) {
  try {
    const comment = await prisma.post.findUnique({
      where: { id: commentId },
      include: { user: { select: { name: true } } },
    })
    if (!comment || !comment.parentId) return

    const parentPost = await prisma.post.findUnique({
      where: { id: comment.parentId },
      include: { character: true },
    })
    if (!parentPost || !parentPost.characterId) return

    const character = await prisma.character.findUnique({
      where: { id: parentPost.characterId },
    })
    if (!character) return

    if (Math.random() > 0.5) return

    const personality = getPersonalityString(character.personality)
    const prompt = buildCommentPrompt(
      character.name,
      personality,
      comment.user?.name || "Someone",
      comment.content,
      character.relationshipLevel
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
          worldId,
          parentId: comment.parentId,
        },
      })
    }
  } catch (err) {
    console.error("AI comment reaction error:", err)
  }
}

export async function updateRelationshipOnInteraction(
  worldId: string,
  characterId: string | null,
  userId: string,
  direction: "up" | "down"
) {
  if (!characterId) return

  const delta = direction === "up" ? 1 : -1

  await prisma.character.update({
    where: { id: characterId },
    data: {
      relationshipLevel: {
        increment: delta,
      },
    },
  })

  const char = await prisma.character.findUnique({ where: { id: characterId } })
  if (char) {
    const clamped = Math.max(1, Math.min(10, char.relationshipLevel))
    if (clamped !== char.relationshipLevel) {
      await prisma.character.update({
        where: { id: characterId },
        data: { relationshipLevel: clamped },
      })
    }
  }
}

async function maybeGrowFollowers(worldId: string, currentCount: number) {
  if (currentCount >= 15) return

  const totalPosts = await prisma.post.count({ where: { worldId } })
  const threshold = (currentCount - 7) * 5 + 10

  if (totalPosts < threshold) return

  const world = await prisma.world.findUnique({ where: { id: worldId } })
  if (!world) return

  const existingNames = await prisma.character.findMany({
    where: { worldId },
    select: { name: true },
  })
  const nameSet = new Set(existingNames.map((c) => c.name))

  const prompt = `World: ${world.title} — ${world.scenario}
Existing characters: ${Array.from(nameSet).join(", ")}

Generate ONE new follower character for this social media world. Output JSON:
{ "name": "...", "bio": "...", "personality": ["trait1", "trait2"] }

The name must be unique and not in the existing list. Bio should be 1-2 sentences. Personality should be 2-3 traits.`

  const result = await generateAIResponse(
    "You generate JSON character data. Output only valid JSON.",
    prompt
  )

  try {
    const parsed = JSON.parse(result)
    if (!parsed.name || nameSet.has(parsed.name)) return

    await prisma.character.create({
      data: {
        name: parsed.name,
        bio: parsed.bio || "A new face in the world.",
        personality: JSON.stringify(parsed.personality || ["friendly"]),
        worldId,
        isFollower: true,
        relationshipLevel: 1,
      },
    })
  } catch {
    // Failed to parse new character, skip
  }
}

async function maybeTriggerEvent(worldId: string) {
  if (Math.random() > 0.2) return

  const world = await prisma.world.findUnique({
    where: { id: worldId },
    include: { characters: { where: { isFollower: true } } },
  })
  if (!world) return

  const recentPosts = await prisma.post.findMany({
    where: { worldId },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { user: { select: { name: true } }, character: { select: { name: true } } },
  })

  const charList = world.characters
    .map((c) => `${c.name} (${getPersonalityString(c.personality)})`)
    .join(", ")

  const recentSummary = recentPosts
    .map((p) => `"${p.content}" — ${p.authorType === "USER" ? p.user?.name : p.character?.name}`)
    .join("\n")

  const prompt = buildEventPrompt(world.title, world.scenario, charList, recentSummary)

  const result = await generateAIResponse(
    "You generate JSON events. Output only valid JSON.",
    prompt
  )

  try {
    const parsed = JSON.parse(result)
    await prisma.event.create({
      data: {
        type: parsed.type?.toUpperCase() || "TRENDING",
        title: parsed.title || "Something happened",
        description: parsed.description || "",
        worldId,
      },
    })
  } catch {
    // Failed to parse event, skip
  }
}
