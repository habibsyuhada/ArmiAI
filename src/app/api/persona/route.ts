import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { personaSchema } from "@/lib/validations"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const persona = await prisma.persona.findUnique({
    where: { userId: session.user.id },
  })

  return NextResponse.json(persona)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Verify user exists in database
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return NextResponse.json({ error: "User not found. Please log in again." }, { status: 401 })
  }

  const body = await req.json()
  const parsed = personaSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }
  const { name, bio, personality, avatarUrl } = parsed.data

  const persona = await prisma.persona.upsert({
    where: { userId: session.user.id },
    update: { name, bio, personality: JSON.stringify(personality), avatarUrl },
    create: {
      userId: session.user.id,
      name,
      bio,
      personality: JSON.stringify(personality),
      avatarUrl,
    },
  })

  return NextResponse.json(persona)
}
