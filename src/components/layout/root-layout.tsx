import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { LogOut } from 'lucide-react'

import { useAuthStore } from '@/stores/auth-store'
import { supabase } from '@/lib/supabase'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/offers', label: 'Offers' },
  { to: '/profile', label: 'Profile' },
] as const

export function RootLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const logout = useAuthStore((s) => s.logout)

  async function handleLogout() {
    await supabase.auth.signOut()
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <nav className="border-b border-border bg-surface px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="flex items-center">
            <img
              src="/onlyvcs-logo.png"
              alt="OnlyVCs"
              className="h-10 w-auto"
            />
          </Link>

          {user && (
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
          )}

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="text-xs text-text-muted">
                  {role ?? 'user'}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
                  title="Log out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className="text-sm text-text-secondary transition-colors hover:text-text-primary"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="rounded-full bg-gold px-4 py-1 text-sm font-semibold text-background transition-shadow hover:shadow-[0_0_20px_rgba(212,168,83,0.3)]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
