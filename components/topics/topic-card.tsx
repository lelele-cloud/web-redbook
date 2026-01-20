'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, Archive, ExternalLink } from 'lucide-react'
import type { TablesRow } from '@/lib/supabase/types'
import { formatDistanceToNow } from '@/lib/utils/date'

interface TopicCardProps {
  topic: TablesRow<'topics'>
  onUpdate: (id: string, data: any) => void
  onDelete: (id: string) => void
}

const priorityColors = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-gray-100 text-gray-700',
}

export function TopicCard({ topic, onUpdate, onDelete }: TopicCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold line-clamp-2 flex-1">{topic.title}</h3>
          {topic.priority && (
            <Badge className={priorityColors[topic.priority]} variant="secondary">
              {topic.priority === 'high' ? '高' : topic.priority === 'medium' ? '中' : '低'}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {topic.description && (
          <p className="text-sm text-gray-600 line-clamp-3">{topic.description}</p>
        )}

        {topic.tags && topic.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {topic.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {topic.reference_url && (
          <a
            href={topic.reference_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-blue-500 hover:underline"
          >
            <ExternalLink className="w-3 h-3" />
            参考链接
          </a>
        )}

        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(topic.created_at))}
          </span>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onUpdate(topic.id, { status: 'archived' })}
            >
              <Archive className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(topic.id)}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
