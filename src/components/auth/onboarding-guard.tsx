import { Navigate, Outlet, useLocation } from 'react-router'

import { useOnboardingStatus } from '@/hooks/use-onboarding-status'

export function OnboardingGuard() {
  const { status, isLoading } = useOnboardingStatus()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="text-sm text-text-muted">Checking your profile...</p>
        </div>
      </div>
    )
  }

  if (
    status === 'needs-onboarding' &&
    location.pathname !== '/onboarding' &&
    location.pathname !== '/role-select'
  ) {
    return <Navigate to="/onboarding" replace />
  }

  if (status === 'onboarded' && location.pathname === '/onboarding') {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
