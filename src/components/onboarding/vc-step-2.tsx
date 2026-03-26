import { useFormContext } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { VcOnboardingData } from '@/lib/validations/onboarding-schema'

export function VcStep2() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<VcOnboardingData>()

  const thesis = watch('investmentThesis') ?? ''

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="investmentThesis">Investment Thesis</Label>
          <span className="text-xs text-text-muted">
            {thesis.length}/1000
          </span>
        </div>
        <Textarea
          id="investmentThesis"
          placeholder="e.g., I invest in founders who look like they haven't slept in 3 days"
          className="min-h-28 bg-surface"
          maxLength={1000}
          {...register('investmentThesis')}
        />
        {errors.investmentThesis && (
          <span className="text-xs text-rose">
            {errors.investmentThesis.message}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          placeholder="Sand Hill Road, obviously"
          className="h-11 bg-surface"
          {...register('location')}
        />
        {errors.location && (
          <span className="text-xs text-rose">
            {errors.location.message}
          </span>
        )}
      </div>
    </div>
  )
}
