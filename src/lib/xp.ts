import { prisma } from "./prisma"

const XP_REWARDS = {
  post: 10,
  comment: 5,
  like_received: 2,
  message: 3,
} as const

const XP_PER_LEVEL = 100

export async function awardXP(userId: string, action: keyof typeof XP_REWARDS) {
  const xpGain = XP_REWARDS[action]

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return null

  const newXP = user.xp + xpGain
  const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1
  const leveledUp = newLevel > user.level

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      xp: newXP,
      level: newLevel,
    },
  })

  // Check achievements
  await checkAchievements(userId)

  return {
    xp: updated.xp,
    level: updated.level,
    xpToNextLevel: XP_PER_LEVEL - (updated.xp % XP_PER_LEVEL),
    leveledUp,
  }
}

export async function getUserStats(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { xp: true, level: true },
  })
  if (!user) return null

  const postsCount = await prisma.post.count({ where: { userId } })
  const commentsCount = await prisma.post.count({ where: { userId, parentId: { not: null } } })
  const worldsCount = await prisma.world.count({ where: { userId } })
  const followersCount = await prisma.character.count({
    where: { world: { userId }, isFollower: true },
  })
  const messagesCount = await prisma.message.count({ where: { userId } })
  const eventsCount = await prisma.event.count({ where: { world: { userId } } })

  const likesReceived = await prisma.post.aggregate({
    where: { userId },
    _sum: { likes: true },
  })

  return {
    xp: user.xp,
    level: user.level,
    xpToNextLevel: XP_PER_LEVEL - (user.xp % XP_PER_LEVEL),
    xpForCurrentLevel: user.xp % XP_PER_LEVEL,
    xpPerLevel: XP_PER_LEVEL,
    postsCount,
    commentsCount,
    worldsCount,
    followersCount,
    messagesCount,
    eventsCount,
    likesReceived: likesReceived._sum.likes || 0,
  }
}

async function checkAchievements(userId: string) {
  const stats = await getUserStats(userId)
  if (!stats) return

  const achievements = await prisma.achievement.findMany()
  const userAchievements = await prisma.userAchievement.findMany({
    where: { userId },
    select: { achievementId: true },
  })
  const unlockedIds = new Set(userAchievements.map((ua) => ua.achievementId))

  for (const ach of achievements) {
    if (unlockedIds.has(ach.id)) continue

    const condition = JSON.parse(ach.condition)
    let unlocked = false

    switch (condition.type) {
      case "posts":
        unlocked = stats.postsCount >= condition.count
        break
      case "comments":
        unlocked = stats.commentsCount >= condition.count
        break
      case "likes_on_post":
        // Check if any single post has enough likes
        const topPost = await prisma.post.findFirst({
          where: { userId },
          orderBy: { likes: "desc" },
          select: { likes: true },
        })
        unlocked = topPost ? topPost.likes >= condition.count : false
        break
      case "worlds":
        unlocked = stats.worldsCount >= condition.count
        break
      case "followers":
        unlocked = stats.followersCount >= condition.count
        break
      case "messages":
        unlocked = stats.messagesCount >= condition.count
        break
      case "events":
        unlocked = stats.eventsCount >= condition.count
        break
      case "level":
        unlocked = stats.level >= condition.count
        break
    }

    if (unlocked) {
      await prisma.userAchievement.create({
        data: { userId, achievementId: ach.id },
      })
    }
  }
}

export async function getUserAchievements(userId: string) {
  const userAchievements = await prisma.userAchievement.findMany({
    where: { userId },
    include: { achievement: true },
    orderBy: { unlockedAt: "desc" },
  })

  const allAchievements = await prisma.achievement.findMany()
  const unlockedIds = new Set(userAchievements.map((ua) => ua.achievementId))

  return {
    unlocked: userAchievements.map((ua) => ({
      ...ua.achievement,
      unlockedAt: ua.unlockedAt.toISOString(),
    })),
    locked: allAchievements
      .filter((a) => !unlockedIds.has(a.id))
      .map((a) => ({ ...a })),
  }
}
