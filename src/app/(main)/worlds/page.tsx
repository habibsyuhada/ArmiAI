import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { WorldsClient } from "@/components/worlds/WorldsClient"

export default async function WorldsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const worlds = await prisma.world.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { characters: true, posts: true, events: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <WorldsClient
      worlds={worlds.map((w) => ({
        ...w,
        createdAt: w.createdAt.toISOString(),
      }))}
    />
  )
}
