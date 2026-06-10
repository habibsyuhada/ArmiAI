import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { triggerAICommentReactions } from "@/lib/ai-triggers"
import { commentSchema } from "@/lib/validations"
import { consumeEnergy } from "@/lib/energy"
import { awardXP } from "@/lib/xp"

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const comments = await prisma.post.findMany({
    where: { parentId: params.id },
    include: { user: { select: { name: true } }, character: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json({
    posts: comments.map((c) => ({
      id: c.id,
      content: c.content,
      authorType: c.authorType,
      authorName: c.authorType === "USER" ? c.user?.name : c.character?.name,
      authorAvatar: null,
      userId: c.userId,
      characterId: c.characterId,
      worldId: c.worldId,
      likes: c.likes,
      parentId: c.parentId,
      createdAt: c.createdAt.toISOString(),
      replyCount: 0,
      likedByUser: false,
    })),
  })
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const parsed = commentSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }
  const { content } = parsed.data

  const post = await prisma.post.findUnique({ where: { id: params.id } })
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 })

  const energyResult = await consumeEnergy(session.user.id, "comment")
  if (!energyResult.success) {
    return NextResponse.json({ error: energyResult.error, energy: energyResult.energy }, { status: 400 })
  }

  const comment = await prisma.post.create({
    data: {
      content,
      authorType: "USER",
      userId: session.user.id,
      worldId: post.worldId,
      parentId: params.id,
    },
    include: {
      user: { select: { name: true } },
    },
  })

  triggerAICommentReactions(comment.id, post.worldId)

  const xpResult = await awardXP(session.user.id, "comment")

  return NextResponse.json({
    id: comment.id,
    content: comment.content,
    authorName: comment.user?.name,
    authorType: "USER",
    authorAvatar: null,
    worldId: comment.worldId,
    createdAt: comment.createdAt.toISOString(),
    energy: energyResult.energy,
    xp: xpResult,
  })
}
