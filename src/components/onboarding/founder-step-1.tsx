import { Controller, useFormContext } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { IndustryMultiSelect } from '@/components/onboarding/industry-multi-select'
import type { FounderOnboardingData } from '@/lib/validations/onboarding-schema'

const STAGE_LABELS: Record<string, string> = {
  'pre-seed': 'Pre-Seed (just vibes)',
  seed: 'Seed (sprouting)',
  'series-a': 'Series A (getting serious)',
  'series-b+': 'Series B+ (big leagues)',
}

export function FounderStep1() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FounderOnboardingData>()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="startupName">Startup Name</Label>
        <Input
          id="startupName"
          placeholder="e.g., Disruptr"
          className="h-11 bg-surface"
          {...register('startupName')}
        />
        {errors.startupName && (
          <span className="text-xs text-rose">
            {errors.startupName.message}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Industry</Label>
        <Controller
          name="industries"
          control={control}
          render={({ field }) => (
            <IndustryMultiSelect
              value={field.value ?? []}
              onChange={field.onChange}
              error={errors.industries?.message}
            />
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Funding Stage</Label>
        <Controller
          name="fundingStage"
          control={control}
          render={({ field }) => (
            <Select value={field.value ?? null} onValueChange={field.onChange}>
              <SelectTrigger className="h-11 w-full bg-surface">
                <SelectValue placeholder="Where are you on the journey?" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STAGE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.fundingStage && (
          <span className="text-xs text-rose">
            {errors.fundingStage.message}
          </span>
        )}
      </div>
    </div>
  )
}
