"use client"

import { Card } from "@/components/ui/Card"

interface DramaAlertProps {
  title: string
  description: string
}

export function DramaAlert({ title, description }: DramaAlertProps) {
  return (
    <Card className="p-4 border-drama/20 bg-drama/5">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-drama text-lg">⚡</span>
        <span className="text-xs font-bold text-drama uppercase tracking-wider">Drama Alert</span>
      </div>
      <h4 className="font-semibold text-sm text-gray-100">{title}</h4>
      <p className="text-xs text-gray-400 mt-1">{description}</p>
    </Card>
  )
}
