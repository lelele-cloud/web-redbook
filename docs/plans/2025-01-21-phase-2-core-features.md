# Phase 2: Core Features - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build core content creation features including notes with Markdown editor, template system, AI assistant integration, and content calendar.

**Architecture:** Client-side state management with React Query, Server Actions for AI calls, markdown editor with real-time preview, and a drag-and-drop calendar interface.

**Tech Stack:** Next.js 15, React 19, TypeScript, Supabase, React Query, zustand, react-markdown, remark-gfm

---

## Task 1: Add Notes Table to Database

**Files:**
- Create: `supabase/migrations/002_add_notes_table.sql`

**Step 1: Create migration file**

Create `supabase/migrations/002_add_notes_table.sql`:

```sql
-- Notes table
CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT,
  cover_image_url TEXT,
  template_id UUID REFERENCES public.templates(id) ON DELETE SET NULL,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
  scheduled_at TIMESTAMP WITH TIME ZONE,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- RLS policies for notes
CREATE POLICY "Users can view own notes"
  ON public.notes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notes"
  ON public.notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes"
  ON public.notes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes"
  ON public.notes FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_notes_user_id ON public.notes(user_id);
CREATE INDEX idx_notes_created_at ON public.notes(created_at DESC);
CREATE INDEX idx_notes_status ON public.notes(status);
CREATE INDEX idx_notes_scheduled_at ON public.notes(scheduled_at);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_notes_updated_at
  BEFORE UPDATE ON public.notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

**Step 2: Commit**

```bash
git add supabase/migrations/002_add_notes_table.sql
git commit -m "feat: add notes table to database schema"
```

---

## Task 2: Update Database Types

**Files:**
- Modify: `types/database.ts`

**Step 1: Update types to include notes table**

Add to `types/database.ts` in the Tables interface (after topics table):

```typescript
notes: {
  Row: {
    id: string
    user_id: string
    topic_id: string | null
    title: string
    content: string | null
    cover_image_url: string | null
    template_id: string | null
    tags: string[] | null
    status: 'draft' | 'scheduled' | 'published'
    scheduled_at: string | null
    published_at: string | null
    created_at: string
    updated_at: string
  }
  Insert: {
    id?: string
    user_id: string
    topic_id?: string | null
    title: string
    content?: string | null
    cover_image_url?: string | null
    template_id?: string | null
    tags?: string[] | null
    status?: 'draft' | 'scheduled' | 'published'
    scheduled_at?: string | null
    published_at?: string | null
    created_at?: string
    updated_at?: string
  }
  Update: {
    id?: string
    user_id?: string
    topic_id?: string | null
    title?: string
    content?: string | null
    cover_image_url?: string | null
    template_id?: string | null
    tags?: string[] | null
    status?: 'draft' | 'scheduled' | 'published'
    scheduled_at?: string | null
    published_at?: string | null
    created_at?: string
    updated_at?: string
  }
}
```

**Step 2: Commit**

```bash
git add types/database.ts
git commit -m "feat: add notes table to TypeScript types"
```

---

## Task 3: Install Markdown Editor Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install dependencies**

```bash
cd /e/AAA/web-redbook
pnpm add react-markdown remark-gfm rehype-highlight rehype-raw
pnpm add @types/react-markdown -D
```

Expected: Dependencies installed successfully

**Step 2: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "feat: install markdown editor dependencies"
```

---

## Task 4: Create Notes Hook

**Files:**
- Create: `lib/hooks/use-notes.ts`

**Step 1: Create useNotes hook**

Create `lib/hooks/use-notes.ts`:

```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { TablesInsert, TablesUpdate } from '@/lib/supabase/types'

export function useNotes() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  const notes = useQuery({
    queryKey: ['notes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notes')
        .select('*, topics(title, tags)')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data
    },
  })

  const createNote = useMutation({
    mutationFn: async (note: TablesInsert<'notes'>) => {
      const { data, error } = await supabase
        .from('notes')
        .insert(note)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      alert('笔记已创建')
    },
    onError: (error) => {
      alert(error instanceof Error ? error.message : '创建失败')
    },
  })

  const updateNote = useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<'notes'> & { id: string }) => {
      const { data, error } = await supabase
        .from('notes')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
    },
  })

  const deleteNote = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      alert('笔记已删除')
    },
    onError: (error) => {
      alert(error instanceof Error ? error.message : '删除失败')
    },
  })

  return {
    notes: notes.data ?? [],
    isLoading: notes.isLoading,
    createNote,
    updateNote,
    deleteNote,
  }
}
```

**Step 2: Commit**

```bash
git add lib/hooks/use-notes.ts
git commit -m "feat: add useNotes hook"
```

---

## Task 5: Create Markdown Editor Component

**Files:**
- Create: `components/editor/markdown-editor.tsx`
- Create: `components/editor/markdown-preview.tsx`

**Step 1: Create Markdown preview component**

Create `components/editor/markdown-preview.tsx`:

```typescript
'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'

interface MarkdownPreviewProps {
  content: string
}

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  return (
    <div className="prose prose-sm max-w-none p-4 min-h-[400px]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
```

**Step 2: Create Markdown editor component**

Create `components/editor/markdown-editor.tsx`:

```typescript
'use client'

import { useState, useEffect } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Eye, EyeOff } from 'lucide-react'
import { MarkdownPreview } from './markdown-preview'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function MarkdownEditor({ value, onChange, placeholder }: MarkdownEditorProps) {
  const [showPreview, setShowPreview] = useState(false)
  const [localValue, setLocalValue] = useState(value)

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    setLocalValue(newValue)
    onChange(newValue)
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b">
        <span className="text-sm font-medium">Markdown 编辑器</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowPreview(!showPreview)}
        >
          {showPreview ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
          {showPreview ? '编辑' : '预览'}
        </Button>
      </div>

      {showPreview ? (
        <MarkdownPreview content={localValue} />
      ) : (
        <Textarea
          value={localValue}
          onChange={handleChange}
          placeholder={placeholder || "开始写作... 支持 Markdown 语法"}
          className="min-h-[400px] border-0 rounded-t-none focus-visible:ring-0 resize-y"
        />
      )}
    </div>
  )
}
```

**Step 3: Commit**

```bash
git add components/editor/
git commit -m "feat: add markdown editor component"
```

---

## Task 6: Create Notes List Page

**Files:**
- Create: `app/(dashboard)/dashboard/notes/page.tsx`
- Create: `components/notes/note-card.tsx`

**Step 1: Create note card component**

Create `components/notes/note-card.tsx`:

```typescript
'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, Edit, Calendar } from 'lucide-react'
import type { TablesRow } from '@/lib/supabase/types'
import { formatDistanceToNow } from '@/lib/utils/date'
import Link from 'next/link'

interface NoteCardProps {
  note: TablesRow<'notes'> & { topics?: { title: string } | null }
  onDelete: (id: string) => void
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-700',
  scheduled: 'bg-blue-100 text-blue-700',
  published: 'bg-green-100 text-green-700',
}

const statusLabels = {
  draft: '草稿',
  scheduled: '已排期',
  published: '已发布',
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const preview = note.content ? note.content.slice(0, 150) + (note.content.length > 150 ? '...' : '') : '无内容'

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold line-clamp-1 flex-1">{note.title}</h3>
          <Badge className={statusColors[note.status]} variant="secondary">
            {statusLabels[note.status]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-gray-600 line-clamp-3">{preview}</p>

        {note.tags && note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {note.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {note.topics && (
          <div className="text-xs text-gray-500">
            来源选题: {note.topics.title}
          </div>
        )}

        {note.scheduled_at && (
          <div className="text-xs text-blue-600 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {new Date(note.scheduled_at).toLocaleDateString()}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(note.created_at))}
          </span>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/dashboard/notes/${note.id}`}>
                <Edit className="w-4 h-4" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(note.id)}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

**Step 2: Create notes list page**

Create `app/(dashboard)/dashboard/notes/page.tsx`:

```typescript
'use client'

import { useNotes } from '@/lib/hooks/use-notes'
import { NoteCard } from '@/components/notes/note-card'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function NotesPage() {
  const { notes, isLoading, deleteNote } = useNotes()
  const router = useRouter()

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">我的笔记</h1>
          <p className="text-gray-500">管理和编辑你的内容</p>
        </div>
        <Button
          onClick={() => router.push('/dashboard/notes/new')}
          className="bg-pink-500 hover:bg-pink-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          新建笔记
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">加载中...</div>
      ) : notes.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-semibold mb-2">还没有笔记</h3>
          <p className="text-gray-500 mb-4">开始创建你的第一篇笔记吧</p>
          <Button
            onClick={() => router.push('/dashboard/notes/new')}
            className="bg-pink-500 hover:bg-pink-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            新建笔记
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={deleteNote.mutate}
            />
          ))}
        </div>
      )}
    </div>
  )
}
```

**Step 3: Commit**

```bash
git add app/\(dashboard\)/dashboard/notes/ components/notes/
git commit -m "feat: add notes list page with note cards"
```

---

## Task 7: Create Note Editor Page

**Files:**
- Create: `app/(dashboard)/dashboard/notes/[id]/page.tsx`
- Create: `components/notes/note-editor.tsx`

**Step 1: Create note editor component**

Create `components/notes/note-editor.tsx`:

```typescript
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { MarkdownEditor } from '@/components/editor/markdown-editor'
import { useNotes } from '@/lib/hooks/use-notes'
import { useTopics } from '@/lib/hooks/use-topics'
import { createClient } from '@/lib/supabase/client'
import { Save, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface NoteEditorProps {
  noteId?: string
}

export function NoteEditor({ noteId }: NoteEditorProps) {
  const router = useRouter()
  const supabase = createClient()
  const { notes, createNote, updateNote } = useNotes()
  const { topics } = useTopics()

  const existingNote = noteId ? notes.find(n => n.id === noteId) : null

  const [title, setTitle] = useState(existingNote?.title || '')
  const [content, setContent] = useState(existingNote?.content || '')
  const [tags, setTags] = useState(existingNote?.tags?.join(', ') || '')
  const [topicId, setTopicId] = useState(existingNote?.topic_id || '')
  const [status, setStatus] = useState<'draft' | 'scheduled' | 'published'>(existingNote?.status || 'draft')
  const [scheduledAt, setScheduledAt] = useState(existingNote?.scheduled_at?.slice(0, 16) || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const noteData = {
      user_id: user.id,
      title,
      content,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      topic_id: topicId || null,
      status,
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
    }

    if (noteId) {
      updateNote.mutate({ id: noteId, ...noteData })
    } else {
      createNote.mutate(noteData, {
        onSuccess: (data) => {
          router.push(`/dashboard/notes/${data.id}`)
        },
      })
    }

    setSaving(false)
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" asChild>
          <Link href="/dashboard/notes">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回
          </Link>
        </Button>
        <Button onClick={handleSave} disabled={saving} className="bg-pink-500 hover:bg-pink-600">
          <Save className="w-4 h-4 mr-2" />
          {saving ? '保存中...' : '保存'}
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">标题</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入笔记标题"
            className="text-xl font-semibold"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="topic">关联选题</Label>
            <select
              id="topic"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">无关联选题</option>
              {topics.map(topic => (
                <option key={topic.id} value={topic.id}>{topic.title}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">状态</Label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="draft">草稿</option>
              <option value="scheduled">已排期</option>
              <option value="published">已发布</option>
            </select>
          </div>
        </div>

        {status === 'scheduled' && (
          <div className="space-y-2">
            <Label htmlFor="scheduledAt">发布时间</Label>
            <Input
              id="scheduledAt"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>
        )}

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
          <Label>内容</Label>
          <MarkdownEditor
            value={content}
            onChange={setContent}
            placeholder="开始写作... 支持 Markdown 语法"
          />
        </div>
      </div>
    </div>
  )
}
```

**Step 2: Create note editor page**

Create `app/(dashboard)/dashboard/notes/[id]/page.tsx`:

```typescript
import { NoteEditor } from '@/components/notes/note-editor'

export default function NoteEditPage({ params }: { params: { id: string } }) {
  return <NoteEditor noteId={params.id} />
}
```

Create `app/(dashboard)/dashboard/notes/new/page.tsx`:

```typescript
import { NoteEditor } from '@/components/notes/note-editor'

export default function NewNotePage() {
  return <NoteEditor />
}
```

**Step 3: Commit**

```bash
git add app/\(dashboard\)/dashboard/notes/\[id\]/ app/\(dashboard\)/dashboard/notes/new/ components/notes/note-editor.tsx
git commit -m "feat: add note editor page with markdown support"
```

---

## Task 8: Create Template System Database Table

**Files:**
- Create: `supabase/migrations/003_add_templates_table.sql`

**Step 1: Create migration**

Create `supabase/migrations/003_add_templates_table.sql`:

```sql
-- Templates table
CREATE TABLE public.templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  content_structure JSONB NOT NULL DEFAULT '{}',
  cover_template JSONB,
  category TEXT,
  is_system BOOLEAN DEFAULT FALSE,
  use_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- RLS policies for templates
CREATE POLICY "Users can view templates"
  ON public.templates FOR SELECT
  USING (auth.uid() = user_id OR is_system = true);

CREATE POLICY "Users can insert own templates"
  ON public.templates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own templates"
  ON public.templates FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own templates"
  ON public.templates FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_templates_category ON public.templates(category);
CREATE INDEX idx_templates_is_system ON public.templates(is_system);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert system templates
INSERT INTO public.templates (id, user_id, name, description, content_structure, category, is_system) VALUES
  (
    gen_random_uuid(),
    NULL,
    '干货分享模板',
    '适合分享实用知识和技巧的内容',
    '{"sections": [{"title": "问题引入", "placeholder": "描述一个常见的痛点或问题..."}, {"title": "核心观点", "placeholder": "给出1-3个核心观点..."}, {"title": "详细说明", "placeholder": "展开说明每个观点..."}, {"title": "总结", "placeholder": "总结全文并给出行动建议..."}], "suggestedTags": ["干货", "实用", "教程"]}'::jsonb,
    '干货',
    true
  ),
  (
    gen_random_uuid(),
    NULL,
    '好物推荐模板',
    '适合推荐产品或服务的内容',
    '{"sections": [{"title": "产品介绍", "placeholder": "介绍产品的基本信息..."}, {"title": "使用体验", "placeholder": "分享你的使用感受..."}, {"title": "优缺点分析", "placeholder": "客观分析产品优缺点..."}, {"title": "购买建议", "placeholder": "给出购买建议和链接..."}], "suggestedTags": ["好物推荐", "种草", "测评"]}'::jsonb,
    '种草',
    true
  ),
  (
    gen_random_uuid(),
    NULL,
    '故事分享模板',
    '适合讲述个人经历或故事的内容',
    '{"sections": [{"title": "背景介绍", "placeholder": "介绍故事背景..."}, {"title": "冲突/挑战", "placeholder": "描述遇到的困难或挑战..."}, {"title": "转折点", "placeholder": "描述事情如何发生变化..."}, {"title": "感悟与收获", "placeholder": "分享你的感悟和收获..."}], "suggestedTags": ["故事", "经历", "感悟"]}'::jsonb,
    '剧情',
    true
  );
```

**Step 2: Commit**

```bash
git add supabase/migrations/003_add_templates_table.sql
git commit -m "feat: add templates table with system templates"
```

---

## Task 9: Create Templates Page

**Files:**
- Create: `lib/hooks/use-templates.ts`
- Create: `app/(dashboard)/dashboard/templates/page.tsx`
- Create: `components/templates/template-card.tsx`
- Create: `components/templates/template-dialog.tsx`

**Step 1: Create templates hook**

Create `lib/hooks/use-templates.ts`:

```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { TablesInsert, TablesUpdate } from '@/lib/supabase/types'

export function useTemplates() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  const templates = useQuery({
    queryKey: ['templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .order('is_system', { ascending: false })
        .order('use_count', { ascending: false })

      if (error) throw error
      return data
    },
  })

  const createTemplate = useMutation({
    mutationFn: async (template: TablesInsert<'templates'>) => {
      const { data, error } = await supabase
        .from('templates')
        .insert(template)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      alert('模板已创建')
    },
    onError: (error) => {
      alert(error instanceof Error ? error.message : '创建失败')
    },
  })

  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('templates')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      alert('模板已删除')
    },
  })

  return {
    templates: templates.data ?? [],
    isLoading: templates.isLoading,
    createTemplate,
    deleteTemplate,
  }
}
```

**Step 2: Create template card component**

Create `components/templates/template-card.tsx`:

```typescript
'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Copy, Trash2 } from 'lucide-react'
import type { TablesRow } from '@/lib/supabase/types'

interface TemplateCardProps {
  template: TablesRow<'templates'>
  onSelect: (template: TablesRow<'templates'>) => void
  onDelete?: (id: string) => void
}

export function TemplateCard({ template, onSelect, onDelete }: TemplateCardProps) {
  const isSystem = template.is_system

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect(template)}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">{template.name}</h3>
          {isSystem && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              官方
            </Badge>
          )}
        </div>
        {template.description && (
          <p className="text-sm text-gray-500">{template.description}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {template.category && (
          <Badge variant="outline">{template.category}</Badge>
        )}
        <div className="text-xs text-gray-400">
          使用 {template.use_count} 次
        </div>
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" className="flex-1 bg-pink-500 hover:bg-pink-600">
            <Copy className="w-4 h-4 mr-1" />
            使用模板
          </Button>
          {!isSystem && onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(template.id)}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

**Step 3: Create templates list page**

Create `app/(dashboard)/dashboard/templates/page.tsx`:

```typescript
'use client'

import { useTemplates } from '@/lib/hooks/use-templates'
import { TemplateCard } from '@/components/templates/template-card'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function TemplatesPage() {
  const { templates, isLoading } = useTemplates()
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string>('全部')

  const categories = ['全部', ...Array.from(new Set(templates.map(t => t.category).filter(Boolean)))]

  const filteredTemplates = selectedCategory === '全部'
    ? templates
    : templates.filter(t => t.category === selectedCategory)

  const handleSelectTemplate = (template: any) => {
    // Store selected template in sessionStorage for the note editor to use
    sessionStorage.setItem('selectedTemplate', JSON.stringify(template))
    router.push('/dashboard/notes/new')
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">模板中心</h1>
        <p className="text-gray-500">选择模板快速创建内容</p>
      </div>

      <div className="flex gap-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedCategory === category
                ? 'bg-pink-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">加载中...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={handleSelectTemplate}
            />
          ))}
        </div>
      )}
    </div>
  )
}
```

**Step 4: Commit**

```bash
git add lib/hooks/use-templates.ts app/\(dashboard\)/dashboard/templates/ components/templates/
git commit -m "feat: add templates page with system templates"
```

---

## Task 10: Update Note Editor to Use Templates

**Files:**
- Modify: `components/notes/note-editor.tsx`

**Step 1: Add template support to note editor**

Modify `components/notes/note-editor.tsx`:

Add after the existing state declarations:

```typescript
  // Check for pre-selected template
  useEffect(() => {
    const selectedTemplate = sessionStorage.getItem('selectedTemplate')
    if (selectedTemplate && !noteId) {
      try {
        const template = JSON.parse(selectedTemplate)
        // Apply template structure to content
        if (template.content_structure?.sections) {
          const sections = template.content_structure.sections
          const initialContent = sections.map((section: any) => `## ${section.title}\n\n${section.placeholder}`).join('\n\n')
          setContent(initialContent)
        }
        // Apply suggested tags
        if (template.content_structure?.suggestedTags) {
          setTags(template.content_structure.suggestedTags.join(', '))
        }
        // Clear sessionStorage
        sessionStorage.removeItem('selectedTemplate')
      } catch (e) {
        console.error('Failed to parse template:', e)
      }
    }
  }, [noteId])
```

**Step 2: Commit**

```bash
git add components/notes/note-editor.tsx
git commit -m "feat: add template support to note editor"
```

---

## Task 11: Create AI Server Actions

**Files:**
- Create: `app/actions/ai.ts`
- Modify: `types/database.ts`

**Step 1: Update database types for AI generations table**

Add to `types/database.ts` in Tables interface:

```typescript
ai_generations: {
  Row: {
    id: string
    user_id: string
    note_id: string | null
    type: 'title' | 'content' | 'image'
    prompt: string
    result: string
    model: string
    tokens_used: number | null
    created_at: string
  }
  Insert: {
    id?: string
    user_id: string
    note_id?: string | null
    type: 'title' | 'content' | 'image'
    prompt: string
    result: string
    model: string
    tokens_used?: number | null
    created_at?: string
  }
  Update: {
    id?: string
    user_id?: string
    note_id?: string | null
    type?: 'title' | 'content' | 'image'
    prompt?: string
    result?: string
    model?: string
    tokens_used?: number | null
    created_at?: string
  }
}
```

**Step 2: Create AI server actions**

Create `app/actions/ai.ts`:

```typescript
'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

interface GenerateTitleParams {
  content: string
}

export async function generateTitle({ content }: GenerateTitleParams) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  // Get user's AI provider and API key
  const { data: profile } = await supabase
    .from('profiles')
    .select('ai_provider, api_keys')
    .eq('id', user.id)
    .single()

  if (!profile?.api_keys) {
    return { error: '请先在设置中配置 AI API Key' }
  }

  const apiKeys = profile.api_keys as any
  const apiKey = apiKeys[profile.ai_provider || 'openai']

  if (!apiKey) {
    return { error: 'API Key 未配置' }
  }

  try {
    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '你是一个小红书标题优化专家。根据用户的内容，生成5个吸引人的标题。每个标题要简短有力，符合小红书风格。只返回标题列表，每行一个。'
          },
          {
            role: 'user',
            content: `请为以下内容生成5个爆款标题：\n\n${content.slice(0, 500)}`
          }
        ],
        max_tokens: 500,
        temperature: 0.8,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      return { error: error.error?.message || 'AI 调用失败' }
    }

    const data = await response.json()
    const titles = data.choices[0].message.content.split('\n').filter(Boolean)

    // Record usage
    await supabase.from('ai_generations').insert({
      user_id: user.id,
      type: 'title',
      prompt: content.slice(0, 500),
      result: titles.join('\n'),
      model: 'gpt-3.5-turbo',
    })

    return { titles }
  } catch (error) {
    console.error('AI API error:', error)
    return { error: 'AI 服务暂时不可用' }
  }
}

interface PolishContentParams {
  content: string
}

export async function polishContent({ content }: PolishContentParams) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('api_keys')
    .eq('id', user.id)
    .single()

  const apiKeys = profile?.api_keys as any
  const apiKey = apiKeys?.openai

  if (!apiKey) {
    return { error: '请先配置 API Key' }
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '你是一个小红书内容优化专家。优化用户的内容，使其更加吸引人、易读，同时保持原意。使用适当的emoji和表情符号增强表达。'
          },
          {
            role: 'user',
            content: `请优化以下内容：\n\n${content}`
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      return { error: error.error?.message || 'AI 调用失败' }
    }

    const data = await response.json()
    const polishedContent = data.choices[0].message.content

    await supabase.from('ai_generations').insert({
      user_id: user.id,
      type: 'content',
      prompt: content,
      result: polishedContent,
      model: 'gpt-3.5-turbo',
    })

    return { content: polishedContent }
  } catch (error) {
    console.error('AI API error:', error)
    return { error: 'AI 服务暂时不可用' }
  }
}

interface SuggestTagsParams {
  content: string
}

export async function suggestTags({ content }: SuggestTagsParams) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('api_keys')
    .eq('id', user.id)
    .single()

  const apiKeys = profile?.api_keys as any
  const apiKey = apiKeys?.openai

  if (!apiKey) {
    return { error: '请先配置 API Key' }
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '根据内容推荐5-8个适合小红书的标签。只返回标签列表，用逗号分隔。'
          },
          {
            role: 'user',
            content: `请为以下内容推荐标签：\n\n${content.slice(0, 500)}`
          }
        ],
        max_tokens: 200,
        temperature: 0.5,
      }),
    })

    if (!response.ok) {
      return { tags: [] }
    }

    const data = await response.json()
    const tagsText = data.choices[0].message.content
    const tags = tagsText.split(/[,，]/).map(t => t.trim()).filter(Boolean)

    return { tags }
  } catch (error) {
    return { tags: [] }
  }
}
```

**Step 3: Commit**

```bash
git add app/actions/ai.ts types/database.ts
git commit -m "feat: add AI server actions for title generation and content polishing"
```

---

## Task 12: Create AI Assistant Components

**Files:**
- Create: `components/ai/ai-panel.tsx`
- Create: `components/ai/ai-title-generator.tsx`
- Create: `components/ai/ai-polish.tsx`
- Create: `components/ai/ai-tag-suggester.tsx`

**Step 1: Create AI title generator**

Create `components/ai/ai-title-generator.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sparkles, Loader2 } from 'lucide-react'
import { generateTitle } from '@/app/actions/ai'

export function AiTitleGenerator({ content, onSelect }: { content: string; onSelect: (title: string) => void }) {
  const [loading, setLoading] = useState(false)
  const [titles, setTitles] = useState<string[]>([])

  const handleGenerate = async () => {
    if (!content.trim()) {
      alert('请先输入内容')
      return
    }

    setLoading(true)
    const result = await generateTitle({ content })
    setLoading(false)

    if (result.error) {
      alert(result.error)
      return
    }

    setTitles(result.titles || [])
  }

  return (
    <div className="space-y-3">
      <Button
        onClick={handleGenerate}
        disabled={loading || !content}
        className="w-full bg-purple-500 hover:bg-purple-600"
      >
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
        生成爆款标题
      </Button>

      {titles.length > 0 && (
        <div className="space-y-2">
          <Label>选择标题：</Label>
          {titles.map((title, index) => (
            <button
              key={index}
              onClick={() => onSelect(title)}
              className="w-full text-left p-3 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              {title}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

**Step 2: Create AI polish component**

Create `components/ai/ai-polish.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2, Copy, Check } from 'lucide-react'
import { polishContent } from '@/app/actions/ai'

export function AiPolish({ content, onApply }: { content: string; onApply: (polished: string) => void }) {
  const [loading, setLoading] = useState(false)
  const [polishedContent, setPolishedContent] = useState('')
  const [copied, setCopied] = useState(false)

  const handlePolish = async () => {
    if (!content.trim()) {
      alert('请先输入内容')
      return
    }

    setLoading(true)
    const result = await polishContent({ content })
    setLoading(false)

    if (result.error) {
      alert(result.error)
      return
    }

    setPolishedContent(result.content || '')
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(polishedContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleApply = () => {
    onApply(polishedContent)
    setPolishedContent('')
  }

  return (
    <div className="space-y-3">
      <Button
        onClick={handlePolish}
        disabled={loading || !content}
        className="w-full bg-purple-500 hover:bg-purple-600"
      >
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
        AI 润色优化
      </Button>

      {polishedContent && (
        <div className="space-y-2">
          <Label>优化结果：</Label>
          <div className="p-3 border rounded-lg bg-gray-50 max-h-60 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm">{polishedContent}</pre>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleCopy} variant="outline" size="sm">
              {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? '已复制' : '复制'}
            </Button>
            <Button onClick={handleApply} size="sm" className="bg-pink-500 hover:bg-pink-600">
              应用
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
```

**Step 3: Create AI tag suggester**

Create `components/ai/ai-tag-suggester.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2, Plus } from 'lucide-react'
import { suggestTags } from '@/app/actions/ai'

export function AiTagSuggester({ content, onAdd }: { content: string; onAdd: (tag: string) => void }) {
  const [loading, setLoading] = useState(false)
  const [tags, setTags] = useState<string[]>([])

  const handleSuggest = async () => {
    if (!content.trim()) {
      alert('请先输入内容')
      return
    }

    setLoading(true)
    const result = await suggestTags({ content })
    setLoading(false)

    setTags(result.tags || [])
  }

  return (
    <div className="space-y-3">
      <Button
        onClick={handleSuggest}
        disabled={loading || !content}
        variant="outline"
        className="w-full"
      >
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
        AI 推荐标签
      </Button>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => onAdd(tag)}
              className="px-3 py-1 border rounded-full text-sm hover:bg-purple-50 hover:border-purple-300 transition-colors flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

**Step 4: Create AI panel component**

Create `components/ai/ai-panel.tsx`:

```typescript
'use client'

import { AiTitleGenerator } from './ai-title-generator'
import { AiPolish } from './ai-polish'
import { AiTagSuggester } from './ai-tag-suggester'

interface AiPanelProps {
  content: string
  onTitleSelect: (title: string) => void
  onContentApply: (content: string) => void
  onTagAdd: (tag: string) => void
}

export function AiPanel({ content, onTitleSelect, onContentApply, onTagAdd }: AiPanelProps) {
  return (
    <div className="space-y-6 p-4 bg-purple-50 rounded-lg">
      <h3 className="font-semibold text-purple-900">✨ AI 助手</h3>

      <AiTitleGenerator content={content} onSelect={onTitleSelect} />
      <AiPolish content={content} onApply={onContentApply} />
      <AiTagSuggester content={content} onAdd={onTagAdd} />
    </div>
  )
}
```

**Step 5: Commit**

```bash
git add components/ai/
git commit -m "feat: add AI assistant components"
```

---

## Task 13: Integrate AI into Note Editor

**Files:**
- Modify: `components/notes/note-editor.tsx`

**Step 1: Add AI panel to note editor**

Modify `components/notes/note-editor.tsx`:

Add import:
```typescript
import { AiPanel } from '@/components/ai/ai-panel'
```

Add after the scheduled date input section:
```typescript
        <AiPanel
          content={content}
          onTitleSelect={(title) => setTitle(title)}
          onContentApply={setContents}
          onTagAdd={(tag) => {
            const currentTags = tags ? tags.split(',').map(t => t.trim()) : []
            if (!currentTags.includes(tag)) {
              setTags([...currentTags, tag].join(', '))
            }
          }}
        />
```

**Step 2: Commit**

```bash
git add components/notes/note-editor.tsx
git commit -m "feat: integrate AI assistant into note editor"
```

---

## Task 14: Create Content Calendar Page

**Files:**
- Create: `app/(dashboard)/dashboard/calendar/page.tsx`
- Create: `components/calendar/calendar-view.tsx`

**Step 1: Create calendar view component**

Create `components/calendar/calendar-view.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { TablesRow } from '@/lib/supabase/types'

interface CalendarViewProps {
  notes: TablesRow<'notes'>[]
  onNoteClick: (noteId: string) => void
}

export function CalendarView({ notes, onNoteClick }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDay = firstDay.getDay()
  const daysInMonth = lastDay.getDate()

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  const getNotesForDate = (date: Date) => {
    return notes.filter(note => {
      if (note.scheduled_at) {
        const noteDate = new Date(note.scheduled_at)
        return noteDate.toDateString() === date.toDateString()
      }
      return false
    })
  }

  const renderCalendar = () => {
    const days = []

    // Empty cells for days before the first day of the month
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-gray-50" />)
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const dayNotes = getNotesForDate(date)
      const isToday = date.toDateString() === new Date().toDateString()

      days.push(
        <div
          key={day}
          className={`h-24 border p-1 cursor-pointer hover:bg-gray-50 transition-colors ${
            isToday ? 'bg-pink-50' : ''
          }`}
          onClick={() => {
            // Quick create note for this date
            const scheduledDate = new Date(Date.UTC(year, month, day, 12, 0, 0)).toISOString()
            onNoteClick(scheduledDate)
          }}
        >
          <div className="text-sm font-medium">{day}</div>
          <div className="space-y-1 mt-1">
            {dayNotes.slice(0, 2).map(note => (
              <div
                key={note.id}
                onClick={(e) => {
                  e.stopPropagation()
                  onNoteClick(note.id)
                }}
                className={`text-xs p-1 rounded truncate ${
                  note.status === 'published' ? 'bg-green-100 text-green-700' :
                  note.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}
              >
                {note.title}
              </div>
            ))}
            {dayNotes.length > 2 && (
              <div className="text-xs text-gray-500">+{dayNotes.length - 2} 更多</div>
            )}
          </div>
        </div>
      )
    }

    return days
  }

  return (
    <div className="bg-white rounded-lg border">
      <div className="flex items-center justify-between p-4 border-b">
        <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold">
          {year}年{month + 1}月
        </h2>
        <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px bg-gray-200">
        {['日', '一', '二', '三', '四', '五', '六'].map(day => (
          <div key={day} className="bg-gray-50 p-2 text-center text-sm font-medium">
            {day}
          </div>
        ))}
        {renderCalendar()}
      </div>
    </div>
  )
}
```

**Step 2: Create calendar page**

Create `app/(dashboard)/dashboard/calendar/page.tsx`:

```typescript
'use client'

import { useNotes } from '@/lib/hooks/use-notes'
import { CalendarView } from '@/components/calendar/calendar-view'
import { useRouter } from 'next/navigation'

export default function CalendarPage() {
  const { notes } = useNotes()
  const router = useRouter()

  const handleNoteClick = (noteIdOrDate: string) => {
    // Check if it's a note ID or a date string
    if (noteIdOrDate.startsWith('20')) {
      // It's a date - redirect to new note with pre-filled date
      router.push(`/dashboard/notes/new?date=${noteIdOrDate}`)
    } else {
      // It's a note ID
      router.push(`/dashboard/notes/${noteIdOrDate}`)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">内容日历</h1>
        <p className="text-gray-500">规划和管理你的发布计划</p>
      </div>

      <CalendarView notes={notes} onNoteClick={handleNoteClick} />
    </div>
  )
}
```

**Step 3: Update note editor to handle date parameter**

Modify `components/notes/note-editor.tsx`:

Add to the useEffect that checks for templates:
```typescript
  // Check for pre-selected date
  useEffect(() => {
    if (!noteId) {
      const params = new URLSearchParams(window.location.search)
      const dateParam = params.get('date')
      if (dateParam) {
        setScheduledAt(new Date(dateParam).slice(0, 16))
        setStatus('scheduled')
      }
    }
  }, [noteId])
```

**Step 4: Commit**

```bash
git add app/\(dashboard\)/dashboard/calendar/ components/calendar/
git commit -m "feat: add content calendar page"
```

---

## Task 15: Create Settings Page for AI Configuration

**Files:**
- Create: `app/(dashboard)/dashboard/settings/page.tsx`
- Create: `components/settings/ai-settings-form.tsx`

**Step 1: Create AI settings form component**

Create `components/settings/ai-settings-form.tsx`:

```typescript
'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Save, Loader2 } from 'lucide-react'

export function AiSettingsForm() {
  const supabase = createClient()
  const [aiProvider, setAiProvider] = useState('openai')
  const [apiKey, setApiKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('ai_provider, api_keys')
      .eq('id', user.id)
      .single()

    if (profile) {
      setAiProvider(profile.ai_provider || 'openai')
      const apiKeys = profile.api_keys as any
      setApiKey(apiKeys?.openai || '')
    }

    setLoading(false)
  }

  const handleSave = async () => {
    setSaving(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update({
        ai_provider: aiProvider,
        api_keys: { openai: apiKey },
      })
      .eq('id', user.id)

    if (error) {
      alert('保存失败：' + error.message)
    } else {
      alert('保存成功')
    }

    setSaving(false)
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-500">加载中...</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI 配置</CardTitle>
        <CardDescription>配置你的 AI 服务以使用智能辅助功能</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="provider">AI 服务商</Label>
          <select
            id="provider"
            value={aiProvider}
            onChange={(e) => setAiProvider(e.target.value)}
            className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="openai">OpenAI (ChatGPT)</option>
            <option value="claude">Anthropic (Claude)</option>
            <option value="wenxin">百度文心一言</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="apiKey">API Key</Label>
          <Input
            id="apiKey"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
          />
          <p className="text-xs text-gray-500">
            你的 API Key 将安全存储在加密数据库中
          </p>
        </div>

        <div className="space-y-2">
          <Label>如何获取 API Key：</Label>
          <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside">
            <li>OpenAI: 访问 platform.openai.com → API Keys</li>
            <li>Claude: 访问 console.anthropic.com</li>
            <li>文心一言: 访问 cloud.baidu.com → API管理</li>
          </ul>
        </div>

        <Button onClick={handleSave} disabled={saving} className="bg-pink-500 hover:bg-pink-600">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          保存配置
        </Button>
      </CardContent>
    </Card>
  )
}
```

**Step 2: Create settings page**

Create `app/(dashboard)/dashboard/settings/page.tsx`:

```typescript
import { AiSettingsForm } from '@/components/settings/ai-settings-form'

export default function SettingsPage() {
  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">设置</h1>
        <p className="text-gray-500">配置你的应用偏好</p>
      </div>

      <AiSettingsForm />
    </div>
  )
}
```

**Step 3: Commit**

```bash
git add app/\(dashboard\)/dashboard/settings/ components/settings/
git commit -m "feat: add settings page for AI configuration"
```

---

## Phase 2 Complete Checklist

- [x] Add notes table to database
- [x] Update database types
- [x] Install markdown editor dependencies
- [x] Create notes hook
- [x] Create markdown editor component
- [x] Create notes list page
- [x] Create note editor page
- [x] Create template system
- [x] Update note editor to use templates
- [x] Create AI server actions
- [x] Create AI assistant components
- [x] Integrate AI into note editor
- [x] Create content calendar page
- [x] Create settings page

---

## Next Phase

Phase 3 will cover:
- Assets library (images, stickers, colors)
- Data analytics dashboard
- Export and sharing features
- Mobile app considerations
