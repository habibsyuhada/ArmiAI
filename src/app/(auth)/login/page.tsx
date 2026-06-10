"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card } from "@/components/ui/Card"

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)
    const result = await signIn("credentials", {
      email: form.get("email") as string,
      password: form.get("password") as string,
      redirect: false,
    })

    if (result?.error) {
      setError("Invalid email or password")
      setLoading(false)
    } else {
      window.location.href = "/timeline"
    }
  }

  return (
    <Card className="p-8" variant="elevated">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-100 mb-2">Welcome back</h1>
        <p className="text-sm text-gray-500">Sign in to continue your adventure</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Email" name="email" type="email" required placeholder="you@example.com" />
        <Input label="Password" name="password" type="password" required placeholder="••••••••" />
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-drama/10 border border-drama/20">
            <svg className="w-4 h-4 text-drama flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-drama">{error}</p>
          </div>
        )}
        <Button type="submit" loading={loading} className="w-full">
          Sign In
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
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-accent-light hover:text-accent transition-colors font-medium">
          Sign up
        </Link>
      </p>
    </Card>
  )
}
