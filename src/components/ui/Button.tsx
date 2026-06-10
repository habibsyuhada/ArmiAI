"use client"

import { ButtonHTMLAttributes, forwardRef } from "react"

type Variant = "primary" | "secondary" | "ghost" | "danger" | "accent"
type Size = "sm" | "md" | "lg"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-accent-gradient text-white shadow-lg shadow-accent/25 hover:shadow-glow hover:from-accent-light hover:via-neon-purple hover:to-neon-blue active:shadow-accent/40",
  accent:
    "bg-accent hover:bg-accent-light text-white shadow-lg shadow-accent/20 hover:shadow-glow",
  secondary:
    "bg-dark-700/60 hover:bg-dark-600/60 text-gray-200 border border-glass hover:border-glass-hover backdrop-blur-sm",
  ghost: "hover:bg-dark-700/40 text-gray-400 hover:text-gray-200",
  danger: "bg-drama/90 hover:bg-drama text-white shadow-lg shadow-drama/20 hover:shadow-glow-drama",
}

const sizeStyles: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-4 py-2 text-sm rounded-lg",
  lg: "px-6 py-3 text-base rounded-xl",
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, className, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.98] ${variantStyles[variant]} ${sizeStyles[size]} ${className || ""}`}
        {...props}
      >
        {loading && (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"
