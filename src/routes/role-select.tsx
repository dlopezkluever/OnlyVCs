import { useEffect } from 'react'
import { useNavigate } from 'react-router'

import { RoleSelector } from '@/components/auth/role-selector'
import { useAuthStore } from '@/stores/auth-store'

export function RoleSelectPage() {
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.role)

  // If user already has a role, skip to dashboard
  useEffect(() => {
    if (role) {
      navigate('/dashboard', { replace: true })
    }
  }, [role, navigate])

  return (
    <div className="flex flex-col items-center gap-6 py-16">
      <h1 className="text-2xl font-bold">Pick Your Side</h1>
      <p className="text-text-secondary">This defines your entire experience.</p>
      <RoleSelector />
    </div>
  )
}
