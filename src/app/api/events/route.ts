import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const worldId = searchParams.get("worldId")
  const type = searchParams.get("type")
  const limit = parseInt(searchParams.get("limit") || "20", 10)

  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  const where: { worldId: string; type?: string } = { worldId }
  if (type) {
    where.type = type
  }

  const events = await prisma.event.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: Math.min(limit, 50),
  })

  return NextResponse.json(events)
}
