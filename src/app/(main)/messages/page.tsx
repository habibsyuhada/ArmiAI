import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { MessagesClient } from "@/components/messages/MessagesClient"

export default async function MessagesPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const activeWorld = await prisma.world.findFirst({
    where: { userId: session.user.id, isActive: true },
  })

  if (!activeWorld) redirect("/onboarding/world")

  return <MessagesClient worldId={activeWorld.id} worldTitle={activeWorld.title} />
}
