import { useFormContext } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FounderOnboardingData } from '@/lib/validations/onboarding-schema'

export function FounderStep3() {
  const {
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<FounderOnboardingData>()

  const targetRaise = watch('targetRaise')

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    const num = raw ? parseInt(raw, 10) : 0
    setValue('targetRaise', num, { shouldValidate: true })
  }

  function formatDisplay(value: number): string {
    if (!value) return ''
    return value.toLocaleString('en-US')
  }

  function getVibe(amount: number): string {
    if (amount >= 10_000_000) return "You're thinking big. We respect that."
    if (amount >= 1_000_000) return "Now we're talking serious money."
    if (amount >= 500_000) return 'Solid. VCs will notice.'
    if (amount >= 100_000) return 'A respectable ask.'
    if (amount >= 1_000) return 'Everyone starts somewhere.'
    return ''
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full max-w-sm">
        <Label htmlFor="targetRaise">Target Raise</Label>
        <div className="relative mt-1.5">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
            $
          </span>
          <Input
            id="targetRaise"
            type="text"
            inputMode="numeric"
            placeholder="500,000"
            value={formatDisplay(targetRaise)}
            onChange={handleChange}
            className="h-14 pl-7 text-center text-2xl font-bold tracking-wide bg-surface"
          />
        </div>
        {errors.targetRaise && (
          <span className="mt-1 block text-xs text-rose">
            {errors.targetRaise.message}
          </span>
        )}
      </div>

      {targetRaise > 0 && (
        <p className="text-sm italic text-text-secondary">
          {getVibe(targetRaise)}
        </p>
      )}

      <p className="text-xs text-text-muted">
        This sets the bounds for VC offers on your profile
      </p>
    </div>
  )
}
