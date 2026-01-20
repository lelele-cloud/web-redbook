'use client'

import { createClient } from '@/lib/supabase/client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { TablesInsert, TablesUpdate } from '@/lib/supabase/types'

export function useTopics() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  const topics = useQuery({
    queryKey: ['topics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('topics')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data
    },
  })

  const createTopic = useMutation({
    mutationFn: async (topic: TablesInsert<'topics'>) => {
      const { data, error } = await supabase
        .from('topics')
        .insert(topic)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
      alert('选题已创建')
    },
    onError: (error) => {
      alert(error instanceof Error ? error.message : '创建失败')
    },
  })

  const updateTopic = useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<'topics'> & { id: string }) => {
      const { data, error } = await supabase
        .from('topics')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
      alert('选题已更新')
    },
    onError: (error) => {
      alert(error instanceof Error ? error.message : '更新失败')
    },
  })

  const deleteTopic = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('topics')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
      alert('选题已删除')
    },
    onError: (error) => {
      alert(error instanceof Error ? error.message : '删除失败')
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
