import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { updateRelationshipOnInteraction } from "@/lib/ai-triggers"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = session.user.id

  const post = await prisma.post.findUnique({
    where: { id: params.id },
    select: { characterId: true, worldId: true },
  })

  const existing = await prisma.interaction.findFirst({
    where: { postId: params.id, userId, type: "LIKE" },
  })

  if (existing) {
    await prisma.interaction.delete({ where: { id: existing.id } })
    await prisma.post.update({
      where: { id: params.id },
      data: { likes: { decrement: 1 } },
    })
    if (post?.characterId) {
      await updateRelationshipOnInteraction(post.worldId, post.characterId, userId, "down")
    }
    return NextResponse.json({ liked: false })
  }

  await prisma.interaction.create({
    data: { type: "LIKE", postId: params.id, userId },
  })
  await prisma.post.update({
    where: { id: params.id },
    data: { likes: { increment: 1 } },
  })

  if (post?.characterId) {
    await updateRelationshipOnInteraction(post.worldId, post.characterId, userId, "up")
  }

  return NextResponse.json({ liked: true })
}
