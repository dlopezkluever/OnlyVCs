import { Link, useLocation, useNavigate } from 'react-router'
import { Home, Compass, Mail, Send, User, LogOut } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { useOfferCountStore } from '@/stores/offer-count-store'
import { supabase } from '@/lib/supabase'

export function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.role)
  const logout = useAuthStore((s) => s.logout)
  const pendingCount = useOfferCountStore((s) => s.pendingCount)

  async function handleLogout() {
    await supabase.auth.signOut()
    logout()
    navigate('/')
  }

  const navItems = [
    { to: '/dashboard', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    {
      to: '/offers',
      label: role === 'vc' ? 'Sent Offers' : 'Offers',
      icon: role === 'vc' ? Send : Mail,
    },
    { to: '/profile', label: 'Profile', icon: User },
  ]

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[72px] flex-col items-center border-r border-border bg-surface py-4 md:flex">
      {/* Logo */}
      <Link to="/dashboard" className="mb-8">
        <img
          src="/onlyvcs-logo.png"
          alt="OnlyVCs"
          className="h-8 w-8 rounded object-contain"
        />
      </Link>

      {/* Nav items */}
      <nav className="flex flex-1 flex-col items-center gap-2">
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
              title={item.label}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl transition-all',
                isActive
                  ? 'bg-gold/15 text-gold'
                  : 'text-text-muted hover:bg-surface-hover hover:text-text-primary',
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.to === '/offers' && role === 'founder' && pendingCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-background">
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        title="Log out"
        className="flex h-10 w-10 items-center justify-center rounded-xl text-text-muted transition-all hover:bg-surface-hover hover:text-rose"
      >
        <LogOut className="h-5 w-5" />
      </button>
    </aside>
  )
}
