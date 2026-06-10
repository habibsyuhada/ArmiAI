import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request, { params }: { params: { characterId: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const worldId = searchParams.get("worldId")
  const cursor = searchParams.get("cursor")
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 100)

  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  const messages = await prisma.message.findMany({
    where: {
      characterId: params.characterId,
      worldId,
      OR: [
        { userId: session.user.id },
        { senderType: "AI" },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  })

  const hasMore = messages.length > limit
  const data = hasMore ? messages.slice(0, limit) : messages

  return NextResponse.json({
    messages: data.reverse().map((m) => ({
      id: m.id,
      content: m.content,
      senderType: m.senderType,
      createdAt: m.createdAt.toISOString(),
    })),
    nextCursor: hasMore ? data[0]?.id : null,
  })
}
