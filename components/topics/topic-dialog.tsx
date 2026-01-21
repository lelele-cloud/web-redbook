'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, X } from 'lucide-react'
import { useTopics } from '@/lib/hooks/use-topics'
import { createClient } from '@/lib/supabase/client'
import { validateTopicForm } from '@/lib/utils/validation'
import { toast } from 'sonner'

export function TopicDialog() {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [referenceUrl, setReferenceUrl] = useState('')
  const [tags, setTags] = useState('')
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ title?: string; description?: string; referenceUrl?: string }>({})

  const { createTopic } = useTopics()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // 验证表单
    const validation = validateTopicForm({ title, description, referenceUrl })
    if (!validation.isValid) {
      const newErrors: { title?: string; description?: string; referenceUrl?: string } = {}
      validation.errors.forEach(error => {
        if (error.includes('标题')) newErrors.title = error
        else if (error.includes('描述')) newErrors.description = error
        else if (error.includes('URL')) newErrors.referenceUrl = error
      })
      setErrors(newErrors)
      return
    }

    setLoading(true)
    setErrors({})

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error('请先登录')
      setLoading(false)
      return
    }

    createTopic.mutate(
      {
        user_id: user.id,
        title,
        description,
        reference_url: referenceUrl || null,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
        priority,
        status: 'draft',
      },
      {
        onSuccess: () => {
          setOpen(false)
          setTitle('')
          setDescription('')
          setReferenceUrl('')
          setTags('')
          setPriority('medium')
        },
        onSettled: () => {
          setLoading(false)
        },
      }
    )
  }

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        className="bg-pink-500 hover:bg-pink-600"
      >
        <Plus className="w-4 h-4 mr-2" />
        新建选题
      </Button>
    )
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">新建选题</h2>
              <p className="text-sm text-gray-500">记录你的灵感或收集爆款选题</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">标题 *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (errors.title) setErrors({ ...errors, title: undefined })
                }}
                placeholder="输入选题标题"
                className={errors.title ? 'border-red-500' : ''}
                maxLength={100}
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value)
                  if (errors.description) setErrors({ ...errors, description: undefined })
                }}
                placeholder="详细描述这个选题..."
                rows={3}
                className={errors.description ? 'border-red-500' : ''}
                maxLength={1000}
              />
              {errors.description && (
                <p className="text-sm text-red-500">{errors.description}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="url">参考链接</Label>
              <Input
                id="url"
                type="url"
                value={referenceUrl}
                onChange={(e) => {
                  setReferenceUrl(e.target.value)
                  if (errors.referenceUrl) setErrors({ ...errors, referenceUrl: undefined })
                }}
                placeholder="https://..."
                className={errors.referenceUrl ? 'border-red-500' : ''}
              />
              {errors.referenceUrl && (
                <p className="text-sm text-red-500">{errors.referenceUrl}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">标签（逗号分隔）</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="职场, 干货, 个人成长"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">优先级</Label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                取消
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-pink-500 hover:bg-pink-600"
              >
                {loading ? '创建中...' : '创建'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
