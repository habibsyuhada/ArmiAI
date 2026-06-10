import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const world = await prisma.world.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: { characters: true, _count: { select: { posts: true, events: true } } },
  })

  if (!world) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(world)
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const data = await req.json()
  const world = await prisma.world.updateMany({
    where: { id: params.id, userId: session.user.id },
    data,
  })

  return NextResponse.json(world)
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Verify world belongs to user
  const world = await prisma.world.findFirst({
    where: { id: params.id, userId: session.user.id },
  })
  if (!world) return NextResponse.json({ error: "Not found" }, { status: 404 })

  // Delete all related records in correct order (children first)
  await prisma.$transaction([
    // Delete messages related to this world
    prisma.message.deleteMany({ where: { worldId: params.id } }),
    // Delete interactions on posts in this world
    prisma.interaction.deleteMany({ where: { post: { worldId: params.id } } }),
    // Delete posts in this world
    prisma.post.deleteMany({ where: { worldId: params.id } }),
    // Delete events in this world
    prisma.event.deleteMany({ where: { worldId: params.id } }),
    // Delete characters in this world
    prisma.character.deleteMany({ where: { worldId: params.id } }),
    // Finally delete the world itself
    prisma.world.deleteMany({ where: { id: params.id, userId: session.user.id } }),
  ])

  return NextResponse.json({ success: true })
}
