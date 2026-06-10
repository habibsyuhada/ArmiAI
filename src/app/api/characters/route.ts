import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const worldId = searchParams.get("worldId")

  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  const characters = await prisma.character.findMany({
    where: { worldId },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json(characters)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { name, bio, personality, avatarUrl, worldId } = await req.json()

  if (!name || !bio || !personality || !worldId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }

  // Verify world belongs to user
  const world = await prisma.world.findFirst({
    where: { id: worldId, userId: session.user.id },
  })
  if (!world) return NextResponse.json({ error: "World not found" }, { status: 404 })

  const character = await prisma.character.create({
    data: {
      name,
      bio,
      personality: JSON.stringify(personality),
      avatarUrl: avatarUrl || null,
      worldId,
    },
  })

  return NextResponse.json(character)
}
