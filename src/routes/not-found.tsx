import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center">
      <h1 className="text-6xl font-extrabold text-gold">404</h1>
      <p className="text-lg text-text-secondary">
        This page doesn't exist. Maybe it pivoted.
      </p>
      <Link
        to="/"
        className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-background transition-shadow hover:shadow-[0_0_20px_rgba(212,168,83,0.3)]"
      >
        Back to Safety
      </Link>
    </div>
  )
}
