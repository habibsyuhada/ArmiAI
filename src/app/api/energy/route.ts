import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getEnergyStatus } from "@/lib/energy"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const status = await getEnergyStatus(session.user.id)
  if (!status) return NextResponse.json({ error: "User not found" }, { status: 404 })

  return NextResponse.json(status)
}
