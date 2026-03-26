import { Link, Outlet, useLocation } from 'react-router'

import { useAuthStore } from '@/stores/auth-store'

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/offers', label: 'Offers' },
  { to: '/profile', label: 'Profile' },
] as const

export function RootLayout() {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <nav className="border-b border-border bg-surface px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="text-xl font-bold text-gold">
            OnlyVCs
          </Link>

          <div className="flex gap-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm transition-colors ${
                  location.pathname === item.to
                    ? 'text-gold'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="text-xs text-text-muted">
            {user ? `${role ?? 'user'}` : 'guest'}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
