import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getUserStats } from "@/lib/xp"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const stats = await getUserStats(session.user.id)
  if (!stats) return NextResponse.json({ error: "User not found" }, { status: 404 })

  return NextResponse.json(stats)
}
