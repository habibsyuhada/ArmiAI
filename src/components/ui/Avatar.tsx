import Image from "next/image"

interface AvatarProps {
  src?: string | null
  name: string
  size?: "sm" | "md" | "lg" | "xl"
  showStatus?: boolean
  status?: "online" | "offline" | "drama"
}

const sizeMap = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-14 h-14 text-lg",
  xl: "w-20 h-20 text-2xl",
}

const statusSizeMap = {
  sm: "w-2.5 h-2.5 -bottom-0 -right-0",
  md: "w-3 h-3 -bottom-0.5 -right-0.5",
  lg: "w-3.5 h-3.5 -bottom-0.5 -right-0.5",
  xl: "w-4 h-4 bottom-0 right-0",
}

export function Avatar({ src, name, size = "md", showStatus, status = "online" }: AvatarProps) {
  const initial = name.charAt(0).toUpperCase()
  const colors = [
    "from-blue-500 to-blue-700",
    "from-purple-500 to-purple-700",
    "from-emerald-500 to-emerald-700",
    "from-pink-500 to-pink-700",
    "from-amber-500 to-amber-700",
    "from-red-500 to-red-700",
    "from-indigo-500 to-indigo-700",
    "from-teal-500 to-teal-700",
    "from-cyan-500 to-cyan-700",
    "from-rose-500 to-rose-700",
  ]
  const colorIndex = name.length % colors.length

  const statusColors = {
    online: "bg-viral",
    offline: "bg-gray-500",
    drama: "bg-drama",
  }

  if (src) {
    return (
      <div className={`relative ${sizeMap[size]} rounded-full overflow-hidden flex-shrink-0 ring-2 ring-dark-700/50`}>
        <Image
          src={src}
          alt={name}
          fill
          className="object-cover"
        />
        {showStatus && (
          <div className={`absolute ${statusSizeMap[size]} ${statusColors[status]} rounded-full ring-2 ring-dark-900`} />
        )}
      </div>
    )
  }

  return (
    <div className="relative flex-shrink-0">
      <div
        className={`${sizeMap[size]} rounded-full bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center font-bold text-white shadow-lg shadow-black/20`}
      >
        {initial}
      </div>
      {showStatus && (
        <div className={`absolute ${statusSizeMap[size]} ${statusColors[status]} rounded-full ring-2 ring-dark-900`} />
      )}
    </div>
  )
}
