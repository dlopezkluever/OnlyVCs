import { useAuthStore } from '@/stores/auth-store'

export function DashboardPage() {
  const role = useAuthStore((s) => s.role)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">
        {role === 'vc' ? 'Deal Flow' : 'Your Feed'}
      </h1>
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <p className="text-text-muted">
          {role === 'vc'
            ? 'No posts yet. The founders are warming up... 🔥'
            : 'Your feed is empty. Time to post some thirst traps... 📸'}
        </p>
      </div>
    </div>
  )
}
