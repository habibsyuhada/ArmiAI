import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateNPCActivity } from "@/lib/ai-triggers"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { worldId } = await req.json()
  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  const world = await prisma.world.findFirst({
    where: { id: worldId, userId: session.user.id },
  })
  if (!world) return NextResponse.json({ error: "World not found" }, { status: 404 })

  const result = await generateNPCActivity(worldId)
  return NextResponse.json(result)
}
