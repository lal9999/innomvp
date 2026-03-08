'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import {
  LayoutDashboard,
  FolderKanban,
  Settings,
  CreditCard,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/dashboard/user-menu'
import { Button } from '@/components/ui/button'

type Profile = {
  id: string
  email: string
  name: string | null
  avatar_url: string | null
  tier: string
  credits: number
}

const NAV_ITEMS = [
  { href: '/dashboard', label: '概览', icon: LayoutDashboard },
  { href: '/dashboard/projects', label: '项目', icon: FolderKanban },
  { href: '/pricing', label: '功能', icon: CreditCard },
  { href: '/settings', label: '设置', icon: Settings },
]

export function DashboardShell({
  user,
  profile,
  children,
}: {
  user: User
  profile: Profile | null
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur px-4 lg:hidden">
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
          <Menu className="h-5 w-5" />
        </Button>
        <Link href="/" className="flex items-center gap-2">
          <Logo size={28} />
          <span className="text-sm font-semibold">innolab</span>
        </Link>
        <div className="ml-auto">
          <UserMenu user={user} profile={profile} />
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-card border-r p-4 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <Link href="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
                <Logo size={28} />
                <span className="text-sm font-semibold">innolab</span>
              </Link>
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <SidebarNav pathname={pathname} onNavigate={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r bg-card">
          <Link href="/" className="flex items-center gap-2.5 px-5 h-14 border-b hover:bg-accent/50 transition-colors">
            <Logo size={28} />
            <span className="text-sm font-bold tracking-tight">innolab</span>
          </Link>
          <div className="flex-1 py-4 px-3 overflow-y-auto">
            <SidebarNav pathname={pathname} />
          </div>
          <div className="border-t p-3">
            <UserMenu user={user} profile={profile} />
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 lg:pl-60">
          <div className="hidden lg:flex h-14 items-center border-b px-6">
            <div className="ml-auto">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>{profile?.credits ?? 0} 积分</span>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium capitalize">
                  {profile?.tier ?? 'free'}
                </span>
              </div>
            </div>
          </div>
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

function SidebarNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(item => {
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
              isActive
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
