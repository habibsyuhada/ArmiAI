"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/Button"
import { Avatar } from "@/components/ui/Avatar"
import { useEnergy } from "@/hooks/useEnergy"

interface NavbarProps {
  onMenuToggle?: () => void
}

export function Navbar({ onMenuToggle }: NavbarProps) {
  const { data: session } = useSession()
  const { energy, maxEnergy } = useEnergy()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-glass">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {session?.user && onMenuToggle && (
            <button
              onClick={onMenuToggle}
              className="lg:hidden p-2 -ml-2 text-gray-400 hover:text-gray-200 transition-colors rounded-lg hover:bg-dark-700/50"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          <Link href="/" className="text-xl font-bold text-gradient">
            ArmiAI
          </Link>
        </div>
        {session?.user ? (
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-800/60 border border-glass">
              <span className="text-xs">⚡</span>
              <div className="w-16 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(energy / maxEnergy) * 100}%`,
                    backgroundColor: energy > 10 ? '#22c55e' : energy > 5 ? '#eab308' : '#ef4444',
                  }}
                />
              </div>
              <span className="text-xs font-medium text-gray-300">{energy}/{maxEnergy}</span>
            </div>
            <button className="p-2.5 text-gray-400 hover:text-gray-200 transition-colors rounded-xl hover:bg-dark-700/50">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button className="relative p-2.5 text-gray-400 hover:text-gray-200 transition-colors rounded-xl hover:bg-dark-700/50">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <div className="absolute top-2 right-2 w-2 h-2 bg-drama rounded-full" />
            </button>
            <Link href="/profile" className="ml-1">
              <Avatar name={session.user.name || "U"} size="sm" />
            </Link>
            <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })} className="ml-1">
              Logout
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Sign Up</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
