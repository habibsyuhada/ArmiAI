import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { triggerAIReactions } from "@/lib/ai-triggers"
import { postSchema } from "@/lib/validations"
import { consumeEnergy } from "@/lib/energy"
import { awardXP } from "@/lib/xp"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const worldId = searchParams.get("worldId")
  const cursor = searchParams.get("cursor")
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50)

  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  const posts = await prisma.post.findMany({
    where: { worldId, parentId: null },
    include: {
      user: { select: { name: true } },
      character: { select: { name: true, avatarUrl: true } },
      _count: { select: { replies: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  })

  const hasMore = posts.length > limit
  const data = hasMore ? posts.slice(0, limit) : posts

  const likedPosts = await prisma.interaction.findMany({
    where: {
      postId: { in: data.map((p) => p.id) },
      userId: session.user.id,
      type: "LIKE",
    },
    select: { postId: true },
  })
  const likedSet = new Set(likedPosts.map((l) => l.postId))

  return NextResponse.json({
    posts: data.map((p) => ({
      id: p.id,
      content: p.content,
      authorType: p.authorType,
      authorName: p.authorType === "USER" ? p.user?.name : p.character?.name,
      authorAvatar: p.character?.avatarUrl || null,
      userId: p.userId,
      characterId: p.characterId,
      worldId: p.worldId,
      likes: p.likes,
      parentId: p.parentId,
      createdAt: p.createdAt.toISOString(),
      replyCount: p._count.replies,
      likedByUser: likedSet.has(p.id),
    })),
    nextCursor: hasMore ? data[data.length - 1].id : null,
  })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Verify user exists in database
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return NextResponse.json({ error: "User not found. Please log in again." }, { status: 401 })
  }

  const body = await req.json()
  const parsed = postSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }
  const { content, worldId } = parsed.data

  const energyResult = await consumeEnergy(session.user.id, "post")
  if (!energyResult.success) {
    return NextResponse.json({ error: energyResult.error, energy: energyResult.energy }, { status: 400 })
  }

  const post = await prisma.post.create({
    data: {
      content,
      authorType: "USER",
      userId: session.user.id,
      worldId,
    },
    include: {
      user: { select: { name: true } },
    },
  })

  triggerAIReactions(post.id, worldId)

  const xpResult = await awardXP(session.user.id, "post")

  return NextResponse.json({
    id: post.id,
    content: post.content,
    authorType: post.authorType,
    authorName: post.user?.name,
    authorAvatar: null,
    userId: post.userId,
    worldId: post.worldId,
    likes: post.likes,
    parentId: post.parentId,
    createdAt: post.createdAt.toISOString(),
    energy: energyResult.energy,
    xp: xpResult,
  })
}
