interface StepIndicatorProps {
  current: number
  total: number
  labels: string[]
}

export function StepIndicator({ current, total, labels }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                i < current
                  ? "bg-accent text-white shadow-glow-sm"
                  : i === current
                  ? "bg-accent/20 text-accent-light border-2 border-accent/40"
                  : "bg-dark-700/60 text-gray-500 border border-glass"
              }`}
            >
              {i < current ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <span className={`text-[10px] mt-1.5 ${i <= current ? "text-accent-light" : "text-gray-600"}`}>
              {labels[i]}
            </span>
          </div>
          {i < total - 1 && (
            <div className={`w-12 h-0.5 mx-2 mt-[-16px] rounded-full ${i < current ? "bg-accent" : "bg-dark-700"}`} />
          )}
        </div>
      ))}
    </div>
  )
}
