"use client"

import { Navbar } from "@/components/shared/Navbar"
import { Sidebar } from "@/components/shared/Sidebar"
import { RightPanel } from "@/components/shared/RightPanel"
import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeWorldId, setActiveWorldId] = useState<string | undefined>()

  const handleWorldChange = useCallback((worldId: string) => {
    setActiveWorldId(worldId)
    setSidebarOpen(false)
    router.push("/timeline")
  }, [router])

  return (
    <div className="min-h-screen bg-dark-950">
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-heavy lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex max-w-7xl mx-auto pt-16">
        {/* Left Sidebar */}
        <aside
          className={`fixed lg:sticky top-16 left-0 z-40 w-64 flex-shrink-0 border-r border-glass h-[calc(100vh-4rem)] overflow-y-auto bg-dark-950/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Sidebar activeWorldId={activeWorldId} onWorldChange={handleWorldChange} />
        </aside>

        {/* Center Feed */}
        <main className="flex-1 min-w-0 border-r border-glass min-h-[calc(100vh-4rem)]">
          {children}
        </main>

        {/* Right Panel - hidden on mobile and tablet */}
        <aside className="hidden xl:block w-80 flex-shrink-0 h-[calc(100vh-4rem)] overflow-y-auto sticky top-16">
          <RightPanel activeWorldId={activeWorldId} />
        </aside>
      </div>
    </div>
  )
}
