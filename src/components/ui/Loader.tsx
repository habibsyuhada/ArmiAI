export function Loader({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeMap = { sm: "h-5 w-5", md: "h-8 w-8", lg: "h-12 w-12" }
  return (
    <div className="flex items-center justify-center p-8">
      <div className="relative">
        <svg
          className={`animate-spin ${sizeMap[size]} text-accent`}
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <div className={`absolute inset-0 ${sizeMap[size]} bg-accent/20 rounded-full blur-lg animate-pulse`} />
      </div>
    </div>
  )
}
