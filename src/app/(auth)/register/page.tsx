"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card } from "@/components/ui/Card"

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)
    const name = form.get("name") as string
    const email = form.get("email") as string
    const password = form.get("password") as string

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Something went wrong")
      setLoading(false)
      return
    }

    router.push("/login")
  }

  return (
    <Card className="p-8" variant="elevated">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-100 mb-2">Create your account</h1>
        <p className="text-sm text-gray-500">Join the AI social network</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Name" name="name" required placeholder="Your display name" />
        <Input label="Email" name="email" type="email" required placeholder="you@example.com" />
        <Input label="Password" name="password" type="password" required placeholder="At least 6 characters" minLength={6} />
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-drama/10 border border-drama/20">
            <svg className="w-4 h-4 text-drama flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-drama">{error}</p>
          </div>
        )}
        <Button type="submit" loading={loading} className="w-full">
          Create Account
        </Button>
      </form>
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-glass" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-2 bg-dark-800 text-gray-500">or</span>
        </div>
      </div>
      <p className="text-sm text-gray-500 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-accent-light hover:text-accent transition-colors font-medium">
          Sign in
        </Link>
      </p>
    </Card>
  )
}
