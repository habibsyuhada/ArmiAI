"use client"

import { Card } from "@/components/ui/Card"

interface TrendingTopic {
  topic: string
  postCount: number
}

interface TrendingTopicsProps {
  topics: TrendingTopic[]
}

export function TrendingTopics({ topics }: TrendingTopicsProps) {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold mb-3 text-gray-100 flex items-center gap-2">
        <svg className="w-4 h-4 text-trending" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
        Trending
      </h3>
      <div className="space-y-2.5">
        {topics.map((topic, i) => (
          <div key={i} className="flex items-center justify-between p-2 -mx-2 rounded-lg hover:bg-dark-700/30 transition-colors">
            <div>
              <p className="text-xs font-medium text-gray-200">{topic.topic}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">{topic.postCount} posts</p>
            </div>
            <span className="text-xs text-gray-600">#{i + 1}</span>
          </div>
        ))}
        {topics.length === 0 && (
          <p className="text-xs text-gray-500">No trending topics yet</p>
        )}
      </div>
    </Card>
  )
}
