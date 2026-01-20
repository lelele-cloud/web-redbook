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
