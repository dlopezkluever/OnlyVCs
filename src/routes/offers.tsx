import { useAuthStore } from '@/stores/auth-store'

export function OffersPage() {
  const role = useAuthStore((s) => s.role)
  const isVc = role === 'vc'

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">
        {isVc ? 'Sent Offers' : 'Offers'}
      </h1>
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <p className="text-text-muted">
          {isVc
            ? "You haven't shot your shot yet. Feeling shy? 😏"
            : 'No offers yet. Your DMs are dry. 📭'}
        </p>
      </div>
    </div>
  )
}
