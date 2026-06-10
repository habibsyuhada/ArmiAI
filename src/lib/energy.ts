import { prisma } from "./prisma"

const MAX_ENERGY = 20
const ENERGY_COSTS = {
  post: 1,
  comment: 1,
  message: 1,
  like: 0,
} as const

export async function checkAndResetEnergy(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return null

  const now = new Date()
  const lastReset = new Date(user.lastEnergyReset)
  const isNewDay =
    now.getUTCDate() !== lastReset.getUTCDate() ||
    now.getUTCMonth() !== lastReset.getUTCMonth() ||
    now.getUTCFullYear() !== lastReset.getUTCFullYear()

  if (isNewDay) {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        energy: MAX_ENERGY,
        lastEnergyReset: now,
      },
    })
    return { energy: updated.energy, maxEnergy: MAX_ENERGY }
  }

  return { energy: user.energy, maxEnergy: MAX_ENERGY }
}

export async function consumeEnergy(userId: string, action: keyof typeof ENERGY_COSTS) {
  const cost = ENERGY_COSTS[action]
  if (cost === 0) return { success: true, energy: 0 }

  const status = await checkAndResetEnergy(userId)
  if (!status) return { success: false, error: "User not found" }

  if (status.energy < cost) {
    return { success: false, error: "Not enough energy", energy: status.energy }
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { energy: { decrement: cost } },
  })

  return { success: true, energy: updated.energy }
}

export async function getEnergyStatus(userId: string) {
  const status = await checkAndResetEnergy(userId)
  if (!status) return null
  return status
}
