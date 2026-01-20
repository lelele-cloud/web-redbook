# Phase 1: MVP Foundation - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the foundational infrastructure for the Xiaohongshu Content Creator app including project setup, authentication, database schema, and the Topics CRUD feature.

**Architecture:** Next.js 15 App Router with Supabase for backend (PostgreSQL + Auth + Storage), shadcn/ui for components, and TypeScript throughout.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, Supabase, Zustand, React Query

---

## Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts`
- Create: `app/layout.tsx`, `app/page.tsx`
- Create: `.env.local.example`

**Step 1: Create package.json**

```bash
cd /e/AAA/web-redbook
pnpm create next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --no-git
```

Expected: Project initialized with Next.js 15

**Step 2: Verify installation**

Run: `pnpm dev`
Expected: Dev server starts on http://localhost:3000, shows default Next.js page
Press `Ctrl+C` to stop

**Step 3: Create .env.local.example**

```bash
cat > .env.local.example << 'EOF'
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EOF
```

**Step 4: Commit**

```bash
git init
git add .
git commit -m "feat: initialize Next.js 15 project with TypeScript and Tailwind"
```

---

## Task 2: Install and Configure Dependencies

**Files:**
- Modify: `package.json`
- Create: `components.json` (shadcn/ui config)

**Step 1: Install core dependencies**

```bash
pnpm add @supabase/supabase-js @supabase/auth-helpers-nextjs zustand @tanstack/react-query
pnpm add -D @tanstack/eslint-plugin-query
```

Expected: Dependencies installed successfully

**Step 2: Initialize shadcn/ui**

```bash
pnpm dlx shadcn@latest init -y -d
```

Expected: Creates `components.json` and `lib/utils.ts`

**Step 3: Install essential shadcn/ui components**

```bash
pnpm dlx shadcn@latest add button card input label textarea select dialog dropdown-menu toast sonner
```

Expected: Components added to `components/ui/`

**Step 4: Commit**

```bash
git add .
git commit -m "feat: install core dependencies and shadcn/ui components"
```

---

## Task 3: Setup Supabase Client and Types

**Files:**
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/types.ts`
- Create: `types/database.ts`

**Step 1: Create database types**

Create `types/database.ts`:

```typescript
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          ai_provider: string | null
          api_keys: Json | null
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          ai_provider?: string | null
          api_keys?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          ai_provider?: string | null
          api_keys?: Json | null
          created_at?: string
        }
      }
      topics: {
        Row: {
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
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          reference_url?: string | null
          tags?: string[] | null
          category?: string | null
          priority?: 'high' | 'medium' | 'low' | null
          status?: 'draft' | 'used' | 'archived'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          reference_url?: string | null
          tags?: string[] | null
          category?: string | null
          priority?: 'high' | 'medium' | 'low' | null
          status?: 'draft' | 'used' | 'archived'
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
```

**Step 2: Create client-side Supabase client**

Create `lib/supabase/client.ts`:

```typescript
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import type { Database } from '@/types/database'

export const createClient = () =>
  createClientComponentClient<Database>()
```

**Step 3: Create server-side Supabase client**

Create `lib/supabase/server.ts`:

```typescript
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'

export const createServerClient = () =>
  createServerComponentClient<Database>({ cookies })
```

**Step 4: Create Supabase utilities**

Create `lib/supabase/types.ts`:

```typescript
import type { Database } from '@/types/database'

export type Tables = Database['public']['Tables']
export type TablesInsert<T extends keyof Tables> = Tables[T]['Insert']
export type TablesUpdate<T extends keyof Tables> = Tables[T]['Update']
export type TablesRow<T extends keyof Tables> = Tables[T]['Row']
```

**Step 5: Commit**

```bash
git add types/ lib/
git commit -m "feat: setup Supabase client and TypeScript types"
```

---

## Task 4: Create Supabase Database Migration

**Files:**
- Create: `supabase/migrations/001_initial_schema.sql`

**Step 1: Create migrations directory**

```bash
mkdir -p supabase/migrations
```

**Step 2: Create initial schema migration**

Create `supabase/migrations/001_initial_schema.sql`:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  ai_provider TEXT,
  api_keys JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Topics table
CREATE TABLE public.topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  reference_url TEXT,
  tags TEXT[] DEFAULT '{}',
  category TEXT,
  priority TEXT CHECK (priority IN ('high', 'medium', 'low')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'used', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;

-- RLS policies for topics
CREATE POLICY "Users can view own topics"
  ON public.topics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own topics"
  ON public.topics FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own topics"
  ON public.topics FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own topics"
  ON public.topics FOR DELETE
  USING (auth.uid() = user_id);

-- Create index on user_id and created_at for better query performance
CREATE INDEX idx_topics_user_id ON public.topics(user_id);
CREATE INDEX idx_topics_created_at ON public.topics(created_at DESC);
CREATE INDEX idx_topics_status ON public.topics(status);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_topics_updated_at
  BEFORE UPDATE ON public.topics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

**Step 3: Commit**

```bash
git add supabase/
git commit -m "feat: add initial database schema migration"
```

---

## Task 5: Setup Authentication Pages

**Files:**
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/layout.tsx`
- Create: `components/auth/login-form.tsx`
- Create: `lib/auth.ts`

**Step 1: Create auth utilities**

Create `lib/auth.ts`:

```typescript
import { createServerClient } from '@/lib/supabase/server'

export async function getCurrentUser() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Get profile data
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return { ...user, profile }
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}
```

**Step 2: Create login form component**

Create `components/auth/login-form.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      toast.success('登录成功')
      window.location.href = '/dashboard'
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '登录失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async () => {
    setLoading(true)

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) throw error

      toast.success('注册成功，请查收邮箱验证链接')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '注册失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>小红书内容助手</CardTitle>
        <CardDescription>登录或注册以开始使用</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? '登录中...' : '登录'}
            </Button>
            <Button type="button" variant="outline" disabled={loading} onClick={handleSignUp}>
              注册
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
```

**Step 3: Create login page**

Create `app/(auth)/login/page.tsx`:

```typescript
import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-yellow-50 p-4">
      <LoginForm />
    </div>
  )
}
```

**Step 4: Create auth layout**

Create `app/(auth)/layout.tsx`:

```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
```

**Step 5: Commit**

```bash
git add app/\(auth\)/ components/auth/ lib/auth.ts
git commit -m "feat: add authentication pages and login form"
```

---

## Task 6: Create Root Layout with Navigation

**Files:**
- Modify: `app/layout.tsx`
- Create: `components/layout/sidebar.tsx`
- Create: `components/layout/mobile-nav.tsx`
- Create: `components/layout/user-menu.tsx`
- Create: `components/providers.tsx`

**Step 1: Create providers wrapper**

Create `components/providers.tsx`:

```typescript
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { Toaster } from 'sonner'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors position="top-center" />
    </QueryClientProvider>
  )
}
```

**Step 2: Create sidebar navigation**

Create `components/layout/sidebar.tsx`:

```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  Home,
  Lightbulb,
  FileText,
  Calendar,
  Palette,
  Image,
  Settings
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', icon: Home, label: '首页' },
  { href: '/dashboard/topics', icon: Lightbulb, label: '选题库' },
  { href: '/dashboard/notes', icon: FileText, label: '笔记' },
  { href: '/dashboard/calendar', icon: Calendar, label: '日历' },
  { href: '/dashboard/templates', icon: Palette, label: '模板' },
  { href: '/dashboard/assets', icon: Image, label: '素材' },
  { href: '/dashboard/settings', icon: Settings, label: '设置' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-white">
      <div className="p-6 border-b">
        <Link href="/dashboard" className="text-xl font-bold text-pink-500">
          小红书助手
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-pink-50 text-pink-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
```

**Step 3: Create mobile navigation**

Create `components/layout/mobile-nav.tsx`:

```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  Home,
  FileText,
  Calendar,
  Palette,
  MoreHorizontal
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Sidebar } from './sidebar'

const mobileNavItems = [
  { href: '/dashboard', icon: Home, label: '首页' },
  { href: '/dashboard/notes', icon: FileText, label: '笔记' },
  { href: '/dashboard/calendar', icon: Calendar, label: '日历' },
  { href: '/dashboard/templates', icon: Palette, label: '模板' },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t flex items-center justify-around px-4 z-50">
        {mobileNavItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1',
                isActive ? 'text-pink-500' : 'text-gray-500'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
            </Link>
          )
        })}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="flex flex-col gap-1 h-auto py-2">
              <MoreHorizontal className="w-5 h-5" />
              <span className="text-xs text-gray-500">更多</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0">
            <Sidebar />
          </SheetContent>
        </Sheet>
      </nav>
    </>
  )
}
```

**Step 4: Create user menu**

Create `components/layout/user-menu.tsx`:

```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { User, LogOut } from 'lucide-react'
import { toast } from 'sonner'

export function UserMenu({ email }: { email?: string }) {
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('已退出登录')
    window.location.href = '/login'
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <User className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <div className="px-2 py-1.5 text-sm text-gray-500">
          {email || '未登录'}
        </div>
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          退出登录
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

**Step 5: Update root layout**

Modify `app/layout.tsx`:

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Sidebar } from '@/components/layout/sidebar'
import { MobileNav } from '@/components/layout/mobile-nav'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '小红书内容助手',
  description: '为小红书创作者打造的一站式内容辅助平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-gray-50">
            <Sidebar />
            <main className="md:pl-64 pb-16 md:pb-0">
              {children}
            </main>
            <MobileNav />
          </div>
        </Providers>
      </body>
    </html>
  )
}
```

**Step 6: Commit**

```bash
git add components/layout/ components/providers.tsx app/layout.tsx
git commit -m "feat: add app layout with sidebar and mobile navigation"
```

---

## Task 7: Create Dashboard Layout and Pages

**Files:**
- Create: `app/(dashboard)/layout.tsx`
- Create: `app/(dashboard)/dashboard/page.tsx`

**Step 1: Create dashboard layout**

Create `app/(dashboard)/layout.tsx`:

```typescript
import { requireAuth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireAuth().catch(() => null)

  if (!user) {
    redirect('/login')
  }

  return <>{children}</>
}
```

**Step 2: Create dashboard page**

Create `app/(dashboard)/dashboard/page.tsx`:

```typescript
import { createServerClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Lightbulb, FileText, Calendar } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get stats
  const [{ count: topicsCount }, { count: notesCount }] = await Promise.all([
    supabase.from('topics').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
  ])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">欢迎回来！</h1>
          <p className="text-gray-500">{user.email}</p>
        </div>
        <Button asChild className="bg-pink-500 hover:bg-pink-600">
          <Link href="/dashboard/topics/new">
            <Plus className="w-4 h-4 mr-2" />
            新建选题
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              选题总数
            </CardTitle>
            <Lightbulb className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{topicsCount || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              笔记总数
            </CardTitle>
            <FileText className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{notesCount || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              本月发布
            </CardTitle>
            <Calendar className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>快速开始</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button variant="outline" asChild className="h-20 flex-col gap-2">
            <Link href="/dashboard/topics">
              <Lightbulb className="w-6 h-6" />
              浏览选题库
            </Link>
          </Button>
          <Button variant="outline" asChild className="h-20 flex-col gap-2">
            <Link href="/dashboard/templates">
              <FileText className="w-6 h-6" />
              选择模板
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
```

**Step 3: Update home page to redirect**

Modify `app/page.tsx`:

```typescript
import { redirect } from 'next/navigation'

export default function HomePage() {
  redirect('/dashboard')
}
```

**Step 4: Commit**

```bash
git add app/\(dashboard\)/ app/page.tsx
git commit -m "feat: add dashboard page with stats overview"
```

---

## Task 8: Create Topics CRUD - List Page

**Files:**
- Create: `app/(dashboard)/dashboard/topics/page.tsx`
- Create: `components/topics/topic-card.tsx`
- Create: `components/topics/topic-list.tsx`
- Create: `components/topics/topic-dialog.tsx`
- Create: `lib/hooks/use-topics.ts`

**Step 1: Create topics hook**

Create `lib/hooks/use-topics.ts`:

```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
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
      toast.success('选题已创建')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : '创建失败')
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
      toast.success('选题已更新')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : '更新失败')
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
```

**Step 2: Create topic card component**

Create `components/topics/topic-card.tsx`:

```typescript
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

const statusLabels = {
  draft: '草稿',
  used: '已使用',
  archived: '已归档',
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
```

**Step 3: Create topic dialog**

Create `components/topics/topic-dialog.tsx`:

```typescript
'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus } from 'lucide-react'
import { useTopics } from '@/lib/hooks/use-topics'
import { createClient } from '@/lib/supabase/client'

export function TopicDialog() {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [referenceUrl, setReferenceUrl] = useState('')
  const [tags, setTags] = useState('')
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium')
  const [loading, setLoading] = useState(false)

  const { createTopic } = useTopics()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-pink-500 hover:bg-pink-600">
          <Plus className="w-4 h-4 mr-2" />
          新建选题
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>新建选题</DialogTitle>
          <DialogDescription>记录你的灵感或收集爆款选题</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">标题 *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入选题标题"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">描述</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="详细描述这个选题..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">参考链接</Label>
            <Input
              id="url"
              type="url"
              value={referenceUrl}
              onChange={(e) => setReferenceUrl(e.target.value)}
              placeholder="https://..."
            />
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
            <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">高</SelectItem>
                <SelectItem value="medium">中</SelectItem>
                <SelectItem value="low">低</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button type="submit" disabled={loading} className="bg-pink-500 hover:bg-pink-600">
              {loading ? '创建中...' : '创建'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

**Step 4: Create topics list page**

Create `app/(dashboard)/dashboard/topics/page.tsx`:

```typescript
'use client'

import { useTopics } from '@/lib/hooks/use-topics'
import { TopicCard } from '@/components/topics/topic-card'
import { TopicDialog } from '@/components/topics/topic-dialog'
import { Input } from '@/components/ui/input'
import { useState } from 'react'

export default function TopicsPage() {
  const { topics, isLoading, deleteTopic, updateTopic } = useTopics()
  const [search, setSearch] = useState('')

  const filteredTopics = topics.filter(topic =>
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
        <div className="text-center py-12 text-gray-500">加载中...</div>
      ) : filteredTopics.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💡</div>
          <h3 className="text-lg font-semibold mb-2">还没有选题</h3>
          <p className="text-gray-500 mb-4">开始收集你的第一个灵感吧</p>
          <TopicDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => (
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
```

**Step 5: Add date utility**

Create `lib/utils/date.ts`:

```typescript
export function formatDistanceToNow(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return '刚刚'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}分钟前`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}小时前`
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}天前`
  if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)}个月前`
  return `${Math.floor(diffInSeconds / 31536000)}年前`
}
```

**Step 6: Add missing shadcn components**

```bash
pnpm dlx shadcn@latest add badge
```

**Step 7: Commit**

```bash
git add app/\(dashboard\)/dashboard/topics/ components/topics/ lib/hooks/use-topics.ts lib/utils/date.ts
git commit -m "feat: add topics CRUD functionality with list page"
```

---

## Task 9: Add Logout Redirect Handling

**Files:**
- Create: `middleware.ts`

**Step 1: Create middleware**

Create `middleware.ts` at root:

```typescript
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Protected routes
  if (req.nextUrl.pathname.startsWith('/dashboard')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url))
    }
  }

  // Redirect logged in users from login page
  if (req.nextUrl.pathname === '/login' && session) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return res
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
}
```

**Step 2: Commit**

```bash
git add middleware.ts
git commit -m "feat: add auth middleware for protected routes"
```

---

## Task 10: Add Environment Setup Instructions

**Files:**
- Create: `README.md`
- Update: `.gitignore`

**Step 1: Create README**

Create `README.md`:

```markdown
# 小红书内容创作助手

为小红书自媒体创作者打造的一站式内容辅助平台。

## 快速开始

### 1. 创建 Supabase 项目

访问 [supabase.com](https://supabase.com) 并创建新项目。

### 2. 运行数据库迁移

在 Supabase Dashboard 的 SQL Editor 中运行 `supabase/migrations/001_initial_schema.sql`

### 3. 配置环境变量

复制 `.env.local.example` 为 `.env.local` 并填入你的 Supabase 凭证：

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

编辑 `.env.local`：

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
\`\`\`

### 4. 安装依赖并运行

\`\`\`bash
pnpm install
pnpm dev
\`\`\`

访问 http://localhost:3000

## 技术栈

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase (PostgreSQL + Auth)
- Zustand
- React Query

## 项目结构

\`\`\`
app/              # Next.js App Router
components/       # React 组件
lib/              # 工具函数和客户端
types/            # TypeScript 类型
supabase/         # 数据库迁移
\`\`\`

## 开发状态

✅ Phase 1: MVP Foundation
- 项目初始化
- Supabase 集成
- 用户认证
- 选题库 CRUD

## 下一步

- [ ] 笔记编辑器
- [ ] 模板系统
- [ ] AI 辅助功能
- [ ] 内容日历
- [ ] 移动端优化
\`\`\`

**Step 2: Update .gitignore**

Modify `.gitignore` (if not exists, create it):

```gitignore
# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
```

**Step 3: Commit**

```bash
git add README.md .gitignore
git commit -m "docs: add README and setup instructions"
```

---

## Phase 1 Complete Checklist

- [x] Next.js 15 project initialized
- [x] Dependencies installed (Supabase, shadcn/ui, Zustand, React Query)
- [x] Database schema created (profiles, topics tables)
- [x] Authentication system (login/signup)
- [x] App layout with sidebar and mobile navigation
- [x] Dashboard page with stats
- [x] Topics CRUD functionality
- [x] Protected routes with middleware

---

## Next Phase

Phase 2 will cover:
- Notes CRUD with Markdown editor
- Template system
- AI assistant integration
- Content calendar

Continue with Phase 2 implementation plan.
