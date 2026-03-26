import { Link } from 'react-router'

export function LandingPage() {
  return (
    <div className="flex flex-col items-center gap-8 py-16 text-center">
      <h1 className="text-4xl font-extrabold tracking-tight">
        <span className="text-gold">OnlyVCs</span>
      </h1>
      <p className="max-w-md text-lg text-text-secondary">
        Where founders seduce VCs into investing. Show me your deck.
      </p>
      <div className="flex gap-4">
        <Link
          to="/signup"
          className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-background transition-shadow hover:shadow-[0_0_20px_rgba(212,168,83,0.3)]"
        >
          Start Scouting
        </Link>
        <Link
          to="/login"
          className="rounded-full border border-gold px-6 py-3 text-sm font-semibold text-gold transition-colors hover:bg-gold/10"
        >
          Log In
        </Link>
      </div>
    </div>
  )
}
