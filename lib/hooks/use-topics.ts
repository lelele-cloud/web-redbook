'use client'

import { createClient } from '@/lib/supabase/client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// 手动定义 Topic 类型以避免类型推导问题
export interface Topic {
  id: string
  user_id: string
  title: string
  description: string | null
  reference_url: string | null
  tags: string[] | null
  category: string | null
  priority: 'high' | 'medium' | 'low' | null
  status: 'draft' | 'used' | 'archived'
  created_at: string
  updated_at: string
}

export interface TopicInsert {
  user_id: string
  title: string
  description?: string | null
  reference_url?: string | null
  tags?: string[] | null
  category?: string | null
  priority?: 'high' | 'medium' | 'low' | null
  status?: 'draft' | 'used' | 'archived'
}

export interface TopicUpdate {
  title?: string
  description?: string | null
  reference_url?: string | null
  tags?: string[] | null
  category?: string | null
  priority?: 'high' | 'medium' | 'low' | null
  status?: 'draft' | 'used' | 'archived'
}

// 类型安全的 Supabase 操作包装器
async function insertTopic(supabase: any, topic: TopicInsert): Promise<Topic> {
  const { data, error } = await supabase
    .from('topics')
    .insert(topic)
    .select()
    .single()

  if (error) throw error
  return data
}

async function updateTopicById(supabase: any, id: string, updates: TopicUpdate): Promise<Topic> {
  const { data, error } = await supabase
    .from('topics')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

async function deleteTopicById(supabase: any, id: string): Promise<void> {
  const { error } = await supabase
    .from('topics')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export function useTopics() {
  const queryClient = useQueryClient()

  const topics = useQuery<Topic[]>({
    queryKey: ['topics'],
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('topics')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as unknown as Topic[]) ?? []
    },
  })

  const createTopic = useMutation({
    mutationFn: (topic: TopicInsert) => {
      const supabase = createClient()
      return insertTopic(supabase, topic)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
      toast.success('选题已创建')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : '创建失败')
    },
  })

  const updateTopic = useMutation({
    mutationFn: (payload: TopicUpdate & { id: string }) => {
      const supabase = createClient()
      const { id, ...updates } = payload
      return updateTopicById(supabase, id, updates)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
      toast.success('选题已更新')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : '更新失败')
    },
  })

  const deleteTopic = useMutation({
    mutationFn: (id: string) => {
      const supabase = createClient()
      return deleteTopicById(supabase, id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
      toast.success('选题已删除')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : '删除失败')
    },
  })

  return {
    topics: topics.data ?? [],
    isLoading: topics.isLoading,
    createTopic,
    updateTopic,
    deleteTopic,
  }
}
