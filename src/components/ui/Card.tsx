import { HTMLAttributes, forwardRef } from "react"

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  variant?: "default" | "elevated" | "outlined"
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hover, variant = "default", className, children, ...props }, ref) => {
    const variantStyles = {
      default: "glass-card",
      elevated: "glass-card shadow-lg shadow-black/20",
      outlined: "bg-dark-800/40 border border-glass backdrop-blur-sm",
    }

    return (
      <div
        ref={ref}
        className={`rounded-xl ${variantStyles[variant]} ${hover ? "glass-card-hover cursor-pointer" : ""} ${className || ""}`}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Card.displayName = "Card"
