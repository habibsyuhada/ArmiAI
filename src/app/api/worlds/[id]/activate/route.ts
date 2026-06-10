import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = session.user.id

  await prisma.world.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false },
  })

  const world = await prisma.world.update({
    where: { id: params.id },
    data: { isActive: true },
  })

  return NextResponse.json(world)
}
