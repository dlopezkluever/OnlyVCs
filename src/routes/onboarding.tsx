import { Navigate } from 'react-router'

import { useAuthStore } from '@/stores/auth-store'
import { FounderOnboarding } from '@/components/onboarding/founder-onboarding'
import { VcOnboarding } from '@/components/onboarding/vc-onboarding'

export function OnboardingPage() {
  const role = useAuthStore((s) => s.role)

  if (role === 'founder') return <FounderOnboarding />
  if (role === 'vc') return <VcOnboarding />

  return <Navigate to="/role-select" replace />
}
