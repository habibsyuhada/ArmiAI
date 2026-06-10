import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { worldSchema } from "@/lib/validations"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const worlds = await prisma.world.findMany({
    where: { userId: session.user.id },
    include: { _count: { select: { characters: true, posts: true } } },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(worlds)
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
  const parsed = worldSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }
  const { title, scenario, fandom, description, language } = parsed.data

  const world = await prisma.world.create({
    data: {
      title,
      scenario,
      fandom: fandom || null,
      description,
      language: language || "en",
      userId: session.user.id,
    },
  })

  return NextResponse.json(world)
}
