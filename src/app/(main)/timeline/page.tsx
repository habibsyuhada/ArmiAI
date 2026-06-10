import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { TimelineClient } from "@/components/timeline/TimelineClient"

export default async function TimelinePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const activeWorld = await prisma.world.findFirst({
    where: { userId: session.user.id, isActive: true },
  })

  const world = activeWorld || await prisma.world.findFirst({
    where: { userId: session.user.id },
  })

  if (!world) {
    redirect("/onboarding/world")
  }

  return (
    <div className="max-w-2xl mx-auto">
      <TimelineClient worldId={world.id} worldTitle={world.title} />
    </div>
  )
}
