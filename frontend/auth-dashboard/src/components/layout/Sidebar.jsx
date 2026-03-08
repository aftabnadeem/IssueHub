import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  FileText,
  Bell,
  LogOut,
  ChevronLeft,
  Zap,
  Layers,
  MailOpen,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { invitesApi } from '@/api/invites'

const bottomItems = [
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
]

export function Sidebar({ mobileOpen, onMobileClose }) {
  const [collapsed, setCollapsed] = useState(false)
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const [inviteCount, setInviteCount] = useState(0)

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'U'

  // Poll for invite count every 60s
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const data = await invitesApi.list()
        setInviteCount(Array.isArray(data) ? data.length : 0)
      } catch {
        // silently fail — don't break the sidebar
      }
    }
    fetchCount()
    const timer = setInterval(fetchCount, 60000)
    return () => clearInterval(timer)
  }, [])

  // Reduce count when user visits the invites page
  useEffect(() => {
    if (pathname === '/dashboard/invites') setInviteCount(0)
  }, [pathname])

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
    { icon: Layers, label: 'Projects', href: '/dashboard/projects' },
    {
      icon: MailOpen,
      label: 'Invites',
      href: '/dashboard/invites',
      badge: inviteCount > 0 ? inviteCount : null,
    },
    { icon: Bell, label: 'Notifications', href: '/dashboard/notifications' },
  ]

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col sidebar-bg transition-all duration-300 ease-in-out',
          collapsed ? 'w-[70px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0 lg:relative lg:inset-auto lg:z-auto'
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            'flex items-center h-16 px-4 sidebar-border border-b shrink-0',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="font-display font-bold text-white text-lg">IssueHub</span>
            </div>
          )}
          {collapsed && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-4 w-4 text-white" />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'hidden lg:flex items-center justify-center h-7 w-7 rounded-md text-white/30 hover:text-white hover:bg-white/10 transition-colors',
              collapsed && 'hidden'
            )}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {navItems.map(({ icon: Icon, label, href, badge }) => {
            const active =
              href === '/dashboard'
                ? pathname === href
                : pathname.startsWith(href)
            return (
              <Link
                key={href}
                to={href}
                onClick={onMobileClose}
                title={collapsed ? label : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                  active
                    ? 'bg-primary text-white'
                    : 'sidebar-fg hover:bg-white/10 hover:text-white',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!collapsed && (
                  <span className="flex-1">{label}</span>
                )}
                {!collapsed && badge && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white px-1">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
                {collapsed && badge && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 pb-4 space-y-1 sidebar-border border-t pt-4">
          {bottomItems.map(({ icon: Icon, label, href }) => (
            <Link
              key={href}
              to={href}
              onClick={onMobileClose}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium sidebar-fg hover:bg-white/10 hover:text-white transition-colors',
                collapsed && 'justify-center px-2'
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          ))}

          {/* User card */}
          <div
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 mt-2',
              collapsed && 'justify-center px-2'
            )}
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">
                  {user?.email ?? 'User'}
                </p>
                <button
                  onClick={logout}
                  className="flex items-center gap-1 text-xs sidebar-fg hover:text-red-400 transition-colors mt-0.5"
                >
                  <LogOut className="h-3 w-3" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
