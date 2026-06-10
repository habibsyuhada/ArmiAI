interface BadgeProps {
  children: React.ReactNode
  variant?: "default" | "accent" | "drama" | "viral" | "trending" | "outline"
  className?: string
}

const variants = {
  default: "bg-dark-600/60 text-gray-300 border border-glass",
  accent: "bg-accent/15 text-accent-light border border-accent/20",
  drama: "bg-drama/15 text-red-400 border border-drama/20",
  viral: "bg-viral/15 text-emerald-400 border border-viral/20",
  trending: "bg-trending/15 text-blue-400 border border-trending/20",
  outline: "bg-transparent text-gray-400 border border-glass hover:border-glass-hover",
}

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium backdrop-blur-sm transition-colors duration-200 ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}
