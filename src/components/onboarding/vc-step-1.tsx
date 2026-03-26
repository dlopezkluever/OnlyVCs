import { useFormContext } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { VcOnboardingData } from '@/lib/validations/onboarding-schema'

export function VcStep1() {
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<VcOnboardingData>()

  const checkMin = watch('checkSizeMin')
  const checkMax = watch('checkSizeMax')

  function handleNumberChange(
    field: 'checkSizeMin' | 'checkSizeMax',
    e: React.ChangeEvent<HTMLInputElement>,
  ) {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    const num = raw ? parseInt(raw, 10) : 0
    setValue(field, num, { shouldValidate: true })
  }

  function formatDisplay(value: number): string {
    if (!value) return ''
    return value.toLocaleString('en-US')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="fundName">Fund Name</Label>
        <Input
          id="fundName"
          placeholder="e.g., Prestige Capital"
          className="h-11 bg-surface"
          {...register('fundName')}
        />
        {errors.fundName && (
          <span className="text-xs text-rose">
            {errors.fundName.message}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="checkSizeMin">Min Check Size</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
              $
            </span>
            <Input
              id="checkSizeMin"
              type="text"
              inputMode="numeric"
              placeholder="25,000"
              value={formatDisplay(checkMin)}
              onChange={(e) => handleNumberChange('checkSizeMin', e)}
              className="h-11 pl-7 bg-surface"
            />
          </div>
          {errors.checkSizeMin && (
            <span className="text-xs text-rose">
              {errors.checkSizeMin.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="checkSizeMax">Max Check Size</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
              $
            </span>
            <Input
              id="checkSizeMax"
              type="text"
              inputMode="numeric"
              placeholder="500,000"
              value={formatDisplay(checkMax)}
              onChange={(e) => handleNumberChange('checkSizeMax', e)}
              className="h-11 pl-7 bg-surface"
            />
          </div>
          {errors.checkSizeMax && (
            <span className="text-xs text-rose">
              {errors.checkSizeMax.message}
            </span>
          )}
        </div>
      </div>

      <p className="text-xs text-text-muted">
        How deep are your pockets?
      </p>
    </div>
  )
}
