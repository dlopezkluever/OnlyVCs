import { Link, Outlet } from 'react-router'

export function PublicLayout() {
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
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
