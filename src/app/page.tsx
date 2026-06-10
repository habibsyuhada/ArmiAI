import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { LandingPage } from "@/components/shared/LandingPage"

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return <LandingPage />
  }

  const hasWorld = await prisma.world.findFirst({
    where: { userId: session.user.id },
    select: { id: true },
  })

  if (!hasWorld) {
    return <LandingPage hasAccount />
  }

  redirect("/timeline")
}
