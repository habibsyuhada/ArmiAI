import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ProfileClient } from "@/components/shared/ProfileClient"

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const userId = session.user.id
  const persona = await prisma.persona.findUnique({ where: { userId } })
  const worlds = await prisma.world.findMany({
    where: { userId },
    include: { _count: { select: { characters: true, posts: true } } },
  })
  const totalPosts = await prisma.post.count({ where: { userId } })

  return (
    <ProfileClient
      persona={persona ? { ...persona, personality: JSON.parse(persona.personality) } : null}
      worlds={worlds}
      totalPosts={totalPosts}
    />
  )
}
