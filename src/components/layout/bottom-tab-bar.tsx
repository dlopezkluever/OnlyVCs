import { Link, useLocation } from 'react-router'
import { Home, Compass, Mail, Send, User } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

export function BottomTabBar() {
  const location = useLocation()
  const role = useAuthStore((s) => s.role)

  const navItems = [
    { to: '/dashboard', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    {
      to: '/offers',
      label: role === 'vc' ? 'Sent' : 'Offers',
      icon: role === 'vc' ? Send : Mail,
    },
    { to: '/profile', label: 'Profile', icon: User },
  ]

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-border bg-surface md:hidden">
      {navItems.map((item) => {
        const isActive =
          item.to === '/profile'
            ? location.pathname.startsWith('/profile')
            : location.pathname === item.to
        const Icon = item.icon

        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              'flex flex-col items-center gap-0.5 px-3 py-1 transition-colors',
              isActive
                ? 'text-gold'
                : 'text-text-muted hover:text-text-primary',
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px]">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
