import { getServerSession } from "next-auth"
import { redirect, notFound } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { WorldDetailClient } from "@/components/worlds/WorldDetailClient"

export default async function WorldDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const world = await prisma.world.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: {
      characters: {
        orderBy: { relationshipLevel: "desc" },
      },
      _count: { select: { posts: true, events: true } },
    },
  })

  if (!world) notFound()

  return (
    <WorldDetailClient
      world={{
        ...world,
        createdAt: world.createdAt.toISOString(),
        characters: world.characters.map((c) => ({
          ...c,
          createdAt: c.createdAt.toISOString(),
          lastActiveAt: c.lastActiveAt?.toISOString() || null,
        })),
      }}
    />
  )
}
