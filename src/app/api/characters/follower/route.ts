import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const ids: string[] = body.characterIds ?? (body.characterId ? [body.characterId] : [])

  if (ids.length === 0) {
    return NextResponse.json({ error: "characterIds required" }, { status: 400 })
  }

  await prisma.character.updateMany({
    where: { id: { in: ids } },
    data: { isFollower: true },
  })

  const characters = await prisma.character.findMany({
    where: { id: { in: ids } },
  })

  return NextResponse.json(characters)
}
