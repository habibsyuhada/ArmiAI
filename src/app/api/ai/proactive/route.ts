import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateProactiveActivity } from "@/lib/ai-triggers"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { worldId } = body

  if (!worldId) {
    return NextResponse.json({ error: "worldId required" }, { status: 400 })
  }

  const result = await generateProactiveActivity(worldId, session.user.id)

  return NextResponse.json(result)
}
