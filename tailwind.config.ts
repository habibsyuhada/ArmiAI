import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: "#06060a",
          900: "#0a0a12",
          800: "#0f0f1a",
          700: "#161625",
          600: "#1e1e32",
          500: "#2a2a42",
          400: "#363654",
        },
        accent: {
          DEFAULT: "#8b5cf6",
          light: "#a78bfa",
          dark: "#7c3aed",
          glow: "rgba(139, 92, 246, 0.3)",
        },
        neon: {
          purple: "#c084fc",
          blue: "#60a5fa",
          pink: "#f472b6",
          cyan: "#22d3ee",
        },
        drama: "#ef4444",
        viral: "#34d399",
        trending: "#60a5fa",
      },
      boxShadow: {
        "glow-sm": "0 0 10px rgba(139, 92, 246, 0.15)",
        glow: "0 0 20px rgba(139, 92, 246, 0.2)",
        "glow-lg": "0 0 40px rgba(139, 92, 246, 0.25)",
        "glow-drama": "0 0 20px rgba(239, 68, 68, 0.2)",
        "glow-viral": "0 0 20px rgba(52, 211, 153, 0.2)",
        "inner-glow": "inset 0 1px 0 rgba(255, 255, 255, 0.05)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "glass-gradient": "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0) 100%)",
        "accent-gradient": "linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%)",
        "accent-gradient-hover": "linear-gradient(135deg, #a78bfa 0%, #818cf8 50%, #60a5fa 100%)",
        "shimmer": "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.03) 50%, transparent 100%)",
      },
      borderColor: {
        "glass": "rgba(255, 255, 255, 0.06)",
        "glass-hover": "rgba(255, 255, 255, 0.1)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
        "scale-in": "scaleIn 0.2s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "shimmer": "shimmer 2s ease-in-out infinite",
        "float": "float 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateX(1rem)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "scale(0.95)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(139, 92, 246, 0.15)" },
          "50%": { boxShadow: "0 0 25px rgba(139, 92, 246, 0.3)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-5px)" },
        },
      },
    },
  },
  plugins: [],
}
export default config
