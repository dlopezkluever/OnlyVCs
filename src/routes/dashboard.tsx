import { useAuthStore } from '@/stores/auth-store'
import { FounderDashboard } from '@/components/dashboard/founder-dashboard'
import { VcDashboard } from '@/components/dashboard/vc-dashboard'

export function DashboardPage() {
  const role = useAuthStore((s) => s.role)

  if (role === 'vc') return <VcDashboard />
  return <FounderDashboard />
}
