import { getCurrentUser } from '@/lib/auth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Lightbulb, FileText, Calendar } from 'lucide-react'
import Link from 'next/link'
import { createServerClient } from '@/lib/supabase/server'

// 强制动态渲染，不在构建时预渲染
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  // 获取当前用户（中间件已保证用户已认证）
  const user = await getCurrentUser()
  if (!user) {
    return null
  }

  const supabase = await createServerClient()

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
