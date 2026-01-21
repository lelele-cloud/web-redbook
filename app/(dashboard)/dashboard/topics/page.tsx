'use client'

import { useTopics, type Topic } from '@/lib/hooks/use-topics'
import { TopicCard } from '@/components/topics/topic-card'
import { TopicDialog } from '@/components/topics/topic-dialog'
import { TopicCardSkeleton } from '@/components/topics/topic-card-skeleton'
import { Input } from '@/components/ui/input'
import { useState } from 'react'

export default function TopicsPage() {
  const { topics, isLoading, deleteTopic, updateTopic } = useTopics()
  const [search, setSearch] = useState('')

  const filteredTopics = topics.filter((topic: Topic) =>
    topic.title.toLowerCase().includes(search.toLowerCase()) ||
    topic.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">选题库</h1>
          <p className="text-gray-500">收集和管理你的内容灵感</p>
        </div>
        <TopicDialog />
      </div>

      <div className="flex gap-4">
        <Input
          placeholder="搜索选题..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <TopicCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💡</div>
          <h3 className="text-lg font-semibold mb-2">还没有选题</h3>
          <p className="text-gray-500 mb-4">开始收集你的第一个灵感吧</p>
          <TopicDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic: Topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              onUpdate={updateTopic.mutate}
              onDelete={deleteTopic.mutate}
            />
          ))}
        </div>
      )}
    </div>
  )
}
