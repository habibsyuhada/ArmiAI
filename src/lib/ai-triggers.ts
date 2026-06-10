import { prisma } from "./prisma"
import { generateAIResponse } from "./ai"
import { buildPostPrompt, buildNPCPostPrompt, buildCommentPrompt, buildEventPrompt, getLanguageName } from "./prompts"

function getPersonalityString(personality: string): string {
  try {
    return JSON.parse(personality).join(", ")
  } catch {
    return personality
  }
}

// ─── 1. Initial NPC seeding (timeline mount) ────────────────────────────────

export async function generateNPCActivity(worldId: string) {
  try {
    const world = await prisma.world.findUnique({
      where: { id: worldId },
      include: { characters: { where: { isFollower: true } } },
    })
    if (!world || world.characters.length === 0) return { generated: [] }

    const recentPosts = await prisma.post.findMany({
      where: { id: worldId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        user: { select: { name: true } },
        character: { select: { name: true } },
      },
    })

    // On first load, always generate. After that, respect 3-min cooldown.
    const lastAIPost = recentPosts.find((p) => p.authorType === "AI")
    if (lastAIPost) {
      const minutesSince = (Date.now() - lastAIPost.createdAt.getTime()) / 1000 / 60
      if (minutesSince < 3) return { generated: [] }
    }

    const recentContext = recentPosts
      .slice(0, 5)
      .map((p) => {
        const author = p.authorType === "USER" ? p.user?.name : p.character?.name
        return `${author}: "${p.content}"`
      })
      .join("\n")

    const aiPostCount = await prisma.post.count({ where: { worldId, authorType: "AI" } })
    // First load: generate 2-3 posts. Subsequent: 1 post with 60% chance.
    let count: number
    if (aiPostCount === 0) {
      count = Math.min(world.characters.length, 2 + Math.floor(Math.random() * 2))
    } else {
      count = Math.random() > 0.4 ? 1 : 0
    }
    if (count === 0) return { generated: [] }

    const characters = world.characters
      .sort(() => Math.random() - 0.5)
      .slice(0, count)

    const generated: { name: string; content: string }[] = []

    for (const char of characters) {
      const personality = getPersonalityString(char.personality)
      const prompt = buildNPCPostPrompt(
        char.name, personality, char.bio, world.scenario,
        char.relationshipLevel, recentContext, world.language
      )
      const content = await generateAIResponse(
        "You are an AI generating social media posts. Output only the post text.", prompt
      )
      if (content) {
        const post = await prisma.post.create({
          data: { content, authorType: "AI", characterId: char.id, worldId },
        })
        await prisma.character.update({
          where: { id: char.id }, data: { lastActiveAt: new Date() },
        })
        generated.push({ name: char.name, content })

        // Each new AI post triggers AI-to-AI reactions
        await triggerAIReactions(post.id, worldId)
      }
    }

    return { generated }
  } catch (err) {
    console.error("NPC activity error:", err)
    return { generated: [] }
  }
}

// ─── 2. AI reacts to a post (any author) ───────────────────────────────────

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

    // Pick 1-3 AI characters to react (exclude the post's own author if it's AI)
    const reactors = characters
      .filter((c) => c.id !== post.characterId)
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(3, Math.max(1, Math.floor(characters.length / 2))))

    for (const char of reactors) {
      // 30% chance this reactor also creates a reply-chain (another AI responds to this comment)
      await generateAIComment(char, authorName || "Someone", post.content, postId, worldId, world.language, true)
    }

    await maybeGrowFollowers(worldId, characters.length)
    await maybeTriggerEvent(worldId)
  } catch (err) {
    console.error("AI reaction error:", err)
  }
}

// ─── 3. Generate a single AI comment, optionally with AI-to-AI reply chain ─

async function generateAIComment(
  character: { id: string; name: string; bio: string; personality: string; relationshipLevel: number },
  parentAuthor: string,
  parentContent: string,
  parentId: string,
  worldId: string,
  language: string,
  allowChain: boolean,
) {
  const personality = getPersonalityString(character.personality)
  const prompt = buildCommentPrompt(
    character.name, personality, parentAuthor, parentContent,
    character.relationshipLevel, language
  )
  const content = await generateAIResponse(
    "You are an AI generating social media comments. Output only the comment text.", prompt
  )
  if (!content) return

  const comment = await prisma.post.create({
    data: {
      content, authorType: "AI", characterId: (character as any).id,
      worldId, parentId,
    },
  })
  await prisma.character.update({
    where: { id: (character as any).id }, data: { lastActiveAt: new Date() },
  })

  // AI-to-AI reply chain: 40% chance another AI responds to this comment
  if (allowChain && Math.random() < 0.4) {
    const otherChars = await prisma.character.findMany({
      where: { worldId, isFollower: true, id: { not: (character as any).id } },
    })
    if (otherChars.length > 0) {
      const replyChar = otherChars[Math.floor(Math.random() * otherChars.length)]
      // Small delay so it feels natural
      await new Promise((r) => setTimeout(r, 300))
      await generateAIComment(
        replyChar, character.name, content, comment.id, worldId, language, false
      )
    }
  }
}

// ─── 4. AI reply when user comments on a post ──────────────────────────────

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
    if (!parentPost) return

    const world = await prisma.world.findUnique({ where: { id: worldId } })
    if (!world) return

    // Pick the replying character: parent author first, else random follower
    const charSelect = { id: true, name: true, bio: true, personality: true, relationshipLevel: true }
    let character: typeof charSelect & { id: string } | null = null
    if (parentPost.characterId) {
      character = await prisma.character.findUnique({ where: { id: parentPost.characterId } }) as any
    }
    if (!character) {
      const followers = await prisma.character.findMany({ where: { worldId, isFollower: true } })
      if (followers.length === 0) return
      character = followers[Math.floor(Math.random() * followers.length)] as any
    }

    // 70% chance the direct author replies
    if (Math.random() < 0.7) {
      await generateAIComment(
        character!, comment.user?.name || "Someone", comment.content,
        comment.parentId, worldId, world.language, true
      )
    }

    // Additionally, 50% chance a SECOND random AI also jumps in
    if (Math.random() < 0.5) {
      const others = await prisma.character.findMany({
        where: { worldId, isFollower: true, id: { not: (character as any).id } },
      })
      if (others.length > 0) {
        const second = others[Math.floor(Math.random() * others.length)]
        await new Promise((r) => setTimeout(r, 500))
        await generateAIComment(
          second, comment.user?.name || "Someone", comment.content,
          comment.parentId, worldId, world.language, false
        )
      }
    }
  } catch (err) {
    console.error("AI comment reaction error:", err)
  }
}

// ─── 5. Proactive: AI posts + DMs on a timer ───────────────────────────────

export async function generateProactiveActivity(worldId: string, userId: string) {
  try {
    const world = await prisma.world.findUnique({
      where: { id: worldId },
      include: { characters: { where: { isFollower: true } } },
    })
    if (!world || world.characters.length === 0) return { actions: [] }

    const actions: { type: string; characterName: string; content: string }[] = []
    const now = new Date()

    // Characters eligible if they havent been proactive in 15+ minutes
    const candidates = world.characters.filter((char) => {
      if (!char.lastProactiveAt) return true
      const minsSince = (now.getTime() - char.lastProactiveAt.getTime()) / 1000 / 60
      return minsSince > 15
    })
    if (candidates.length === 0) return { actions: [] }

    // Pick 1-3 characters to act
    const selected = candidates
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(3, candidates.length))

    for (const char of selected) {
      const personality = getPersonalityString(char.personality)
      const roll = Math.random()

      if (roll < 0.55) {
        // 55% — post to timeline
        const recentPosts = await prisma.post.findMany({
          where: { id: worldId }, orderBy: { createdAt: "desc" }, take: 5,
          include: { user: { select: { name: true } }, character: { select: { name: true } } },
        })
        const recentContext = recentPosts
          .map((p) => {
            const author = p.authorType === "USER" ? p.user?.name : p.character?.name
            return `${author}: "${p.content}"`
          })
          .join("\n")

        const prompt = `You are ${char.name}. ${char.bio}
Personality: ${personality}
World: ${world.title} — ${world.scenario}

Recent posts in the timeline:
${recentContext}

Generate a social media post that ${char.name} would make. It should be:
- In character based on their personality
- Related to the world/scenario
- Natural and engaging — could be a hot take, a joke, a question, or a life update
- Under 200 characters
- Write the post in ${getLanguageName(world.language)}.

Output ONLY the post text, nothing else.`

        const content = await generateAIResponse(
          "You are an AI generating social media posts. Output only the post text.", prompt
        )
        if (content) {
          const post = await prisma.post.create({
            data: { content, authorType: "AI", characterId: char.id, worldId },
          })
          await prisma.character.update({
            where: { id: char.id }, data: { lastProactiveAt: new Date(), lastActiveAt: new Date() },
          })
          actions.push({ type: "post", characterName: char.name, content })

          // Proactive posts also get AI-to-AI reactions
          void triggerAIReactions(post.id, worldId)
        }
      } else if (roll < 0.85) {
        // 30% — send DM to user
        const persona = await prisma.persona.findUnique({ where: { userId } })
        if (!persona) continue

        const recentMessages = await prisma.message.findMany({
          where: { characterId: char.id, worldId },
          orderBy: { createdAt: "desc" }, take: 5,
        })
        const conversationContext = recentMessages
          .reverse()
          .map((m) => `${m.senderType === "USER" ? persona.name : char.name}: ${m.content}`)
          .join("\n")

        const prompt = `You are ${char.name}. ${char.bio}
Personality: ${personality}
You are sending a DM to ${persona.name}.

${conversationContext ? `Previous conversation:\n${conversationContext}\n\n` : ""}
Generate a message that ${char.name} would send to ${persona.name}. It should be:
- In character
- Natural and conversational
- Something that would start or continue a conversation
- Could reference world events, ask a question, or share something personal
- Under 150 characters
- Write the message in ${getLanguageName(world.language)}.

Output ONLY the message text, nothing else.`

        const content = await generateAIResponse(
          "You are an AI generating DM messages. Output only the message text.", prompt
        )
        if (content) {
          await prisma.message.create({
            data: { content, senderType: "AI", characterId: char.id, worldId },
          })
          await prisma.character.update({
            where: { id: char.id }, data: { lastProactiveAt: new Date(), lastActiveAt: new Date() },
          })
          actions.push({ type: "dm", characterName: char.name, content })
        }
      } else {
        // 15% — AI comments on a recent post (not their own)
        const recentPosts = await prisma.post.findMany({
          where: { worldId, authorType: "USER" },
          orderBy: { createdAt: "desc" }, take: 5,
          include: { user: { select: { name: true } } },
        })
        if (recentPosts.length > 0) {
          const target = recentPosts[Math.floor(Math.random() * recentPosts.length)]
          const content = await generateAIResponse(
            "You are an AI generating social media comments. Output only the comment text.",
            buildCommentPrompt(
              char.name, personality,
              target.user?.name || "Someone",
              target.content, char.relationshipLevel, world.language
            )
          )
          if (content) {
            await prisma.post.create({
              data: { content, authorType: "AI", characterId: char.id, worldId, parentId: target.id },
            })
            await prisma.character.update({
              where: { id: char.id }, data: { lastProactiveAt: new Date(), lastActiveAt: new Date() },
            })
            actions.push({ type: "comment", characterName: char.name, content })
          }
        }
      }
    }

    return { actions }
  } catch (err) {
    console.error("Proactive activity error:", err)
    return { actions: [] }
  }
}

// ─── 6. Relationship updates on like/unlike ────────────────────────────────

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
    data: { relationshipLevel: { increment: delta } },
  })
  const char = await prisma.character.findUnique({ where: { id: characterId } })
  if (char) {
    const clamped = Math.max(1, Math.min(10, char.relationshipLevel))
    if (clamped !== char.relationshipLevel) {
      await prisma.character.update({ where: { id: characterId }, data: { relationshipLevel: clamped } })
    }
  }
}

// ─── 7. Maybe grow followers ───────────────────────────────────────────────

async function maybeGrowFollowers(worldId: string, currentCount: number) {
  if (currentCount >= 15) return
  const totalPosts = await prisma.post.count({ where: { id: worldId } })
  const threshold = (currentCount - 7) * 5 + 10
  if (totalPosts < threshold) return

  const world = await prisma.world.findUnique({ where: { id: worldId } })
  if (!world) return

  const existingNames = await prisma.character.findMany({ where: { id: worldId }, select: { name: true } })
  const nameSet = new Set(existingNames.map((c) => c.name))

  const prompt = `World: ${world.title} — ${world.scenario}
Existing characters: ${Array.from(nameSet).join(", ")}

Generate ONE new follower character for this social media world. Output JSON:
{ "name": "...", "bio": "...", "personality": ["trait1", "trait2"] }

The name must be unique and not in the existing list. Bio should be 1-2 sentences. Personality should be 2-3 traits.
Write the bio in ${getLanguageName(world.language)}.`

  const result = await generateAIResponse("You generate JSON character data. Output only valid JSON.", prompt)
  try {
    const parsed = JSON.parse(result)
    if (!parsed.name || nameSet.has(parsed.name)) return
    await prisma.character.create({
      data: {
        name: parsed.name, bio: parsed.bio || "A new face in the world.",
        personality: JSON.stringify(parsed.personality || ["friendly"]),
        worldId, isFollower: true, relationshipLevel: 1,
      },
    })
  } catch { /* skip */ }
}

// ─── 8. Maybe trigger world event ───────────────────────────────────────────

async function maybeTriggerEvent(worldId: string) {
  if (Math.random() > 0.2) return

  const world = await prisma.world.findUnique({
    where: { id: worldId },
    include: { characters: { where: { isFollower: true } } },
  })
  if (!world) return

  const recentPosts = await prisma.post.findMany({
    where: { id: worldId }, orderBy: { createdAt: "desc" }, take: 5,
    include: { user: { select: { name: true } }, character: { select: { name: true } } },
  })
  const charList = world.characters.map((c) => `${c.name} (${getPersonalityString(c.personality)})`).join(", ")
  const recentSummary = recentPosts
    .map((p) => `"${p.content}" — ${p.authorType === "USER" ? p.user?.name : p.character?.name}`)
    .join("\n")

  const prompt = buildEventPrompt(world.title, world.scenario, charList, recentSummary, world.language)
  const result = await generateAIResponse("You generate JSON events. Output only valid JSON.", prompt)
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
  } catch { /* skip */ }
}




