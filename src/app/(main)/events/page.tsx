import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { EventsClient } from "@/components/events/EventsClient"

export default async function EventsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const activeWorld = await prisma.world.findFirst({
    where: { userId: session.user.id, isActive: true },
  })

  if (!activeWorld) {
    return <p className="text-gray-500 text-center py-12">No active world found.</p>
  }

  const events = await prisma.event.findMany({
    where: { worldId: activeWorld.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  return (
    <EventsClient
      worldId={activeWorld.id}
      worldTitle={activeWorld.title}
      events={events.map((e) => ({ ...e, createdAt: e.createdAt.toISOString() }))}
    />
  )
}
