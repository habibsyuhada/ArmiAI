import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { SessionProvider } from "@/components/shared/SessionProvider"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "ArmiAI - Be anyone in your own world",
  description:
    "Social media simulation where you are the main character in an AI-powered social network.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  )
}
