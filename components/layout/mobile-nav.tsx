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
  Settings,
  MoreHorizontal,
  X
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useEffect } from 'react'

const mobileNavItems = [
  { href: '/dashboard', icon: Home, label: '首页' },
  { href: '/dashboard/notes', icon: FileText, label: '笔记' },
  { href: '/dashboard/calendar', icon: Calendar, label: '日历' },
  { href: '/dashboard/templates', icon: Palette, label: '模板' },
]

const allNavItems = [
  { href: '/dashboard', icon: Home, label: '首页' },
  { href: '/dashboard/topics', icon: Lightbulb, label: '选题库' },
  { href: '/dashboard/notes', icon: FileText, label: '笔记' },
  { href: '/dashboard/calendar', icon: Calendar, label: '日历' },
  { href: '/dashboard/templates', icon: Palette, label: '模板' },
  { href: '/dashboard/assets', icon: Image, label: '素材' },
  { href: '/dashboard/settings', icon: Settings, label: '设置' },
]

export function MobileNav() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  // Close menu when route changes
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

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
        <button
          onClick={() => setMenuOpen(true)}
          className="flex flex-col items-center gap-1 text-gray-500 hover:text-pink-500"
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-xs">更多</span>
        </button>
      </nav>

      {/* Full Screen Menu Overlay */}
      {menuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-64 bg-white z-50 shadow-lg">
            <div className="p-4 border-b flex items-center justify-between">
              <span className="font-bold text-lg">菜单</span>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1">
              {allNavItems.map((item) => {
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
          </div>
        </>
      )}
    </>
  )
}
