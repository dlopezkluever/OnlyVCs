import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Briefcase, Rocket } from 'lucide-react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { cn } from '@/lib/utils'
import type { Role } from '@/types/common.types'

const ROLES = [
  {
    value: 'founder' as Role,
    label: "I'm a Founder",
    description: 'Show VCs what you got. Post your pitch, seduce investors, raise capital.',
    icon: Rocket,
  },
  {
    value: 'vc' as Role,
    label: "I'm a VC",
    description: 'Scout the hottest startups. Slide into their DMs with term sheets.',
    icon: Briefcase,
  },
] as const

export function RoleSelector() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const setRole = useAuthStore((s) => s.setRole)
  const [selected, setSelected] = useState<Role | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    if (!selected || !user) return

    setIsLoading(true)
    setError('')

    const { error: insertError } = await supabase.from('profiles').insert({
      id: user.id,
      role: selected,
    })

    if (insertError) {
      setIsLoading(false)
      if (insertError.message.includes('duplicate')) {
        // Profile already exists — fetch role and redirect
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()
        if (profile) {
          setRole(profile.role)
          navigate('/dashboard')
          return
        }
      }
      setError('Something went wrong. Please try again.')
      return
    }

    setRole(selected)
    // Route to onboarding based on role (onboarding pages will be built in 1.5/1.6)
    navigate('/dashboard')
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ROLES.map((role) => {
          const Icon = role.icon
          const isSelected = selected === role.value
          return (
            <button
              key={role.value}
              type="button"
              onClick={() => setSelected(role.value)}
              className={cn(
                'group flex flex-col items-center gap-4 rounded-xl border-2 bg-surface p-8 text-center transition-all hover:bg-surface-hover',
                isSelected
                  ? 'border-gold glow-gold'
                  : 'border-border hover:border-gold/40',
              )}
            >
              <div
                className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full transition-colors',
                  isSelected
                    ? 'bg-gold/20 text-gold'
                    : 'bg-surface-raised text-text-muted group-hover:text-gold-dim',
                )}
              >
                <Icon className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold">{role.label}</h3>
              <p className="text-sm text-text-secondary">{role.description}</p>
            </button>
          )
        })}
      </div>

      {error && (
        <div className="rounded-lg border border-rose/30 bg-rose/10 px-3 py-2 text-sm text-rose">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleConfirm}
        disabled={!selected || isLoading}
        className={cn(
          'rounded-full px-8 py-3 text-sm font-semibold transition-all',
          selected
            ? 'bg-gold text-background hover:shadow-[0_0_20px_rgba(212,168,83,0.3)]'
            : 'cursor-not-allowed bg-surface text-text-muted',
        )}
      >
        {isLoading ? 'Setting up...' : 'Continue'}
      </button>
    </div>
  )
}
