import { Sidebar } from '@/components/layout/sidebar'
import { MobileNav } from '@/components/layout/mobile-nav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 认证由中间件处理
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main className="md:pl-64 pb-16 md:pb-0">
        {children}
      </main>
      <MobileNav />
    </div>
  )
}
