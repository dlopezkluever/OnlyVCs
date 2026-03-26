import { Controller, useFormContext } from 'react-hook-form'

import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ImageUploadField } from '@/components/onboarding/image-upload-field'
import type { FounderOnboardingData } from '@/lib/validations/onboarding-schema'

export function FounderStep2() {
  const {
    register,
    watch,
    control,
    formState: { errors },
  } = useFormContext<FounderOnboardingData>()

  const tagline = watch('tagline') ?? ''

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-6">
        <Controller
          name="avatarFile"
          control={control}
          render={({ field }) => (
            <ImageUploadField
              label="Profile Photo"
              value={field.value}
              onChange={field.onChange}
              variant="avatar"
              error={errors.avatarFile?.message}
            />
          )}
        />

        <div className="flex-1">
          <Controller
            name="coverFile"
            control={control}
            render={({ field }) => (
              <ImageUploadField
                label="Cover Image"
                value={field.value}
                onChange={field.onChange}
                variant="cover"
                error={errors.coverFile?.message}
              />
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="tagline">Tagline / Bio</Label>
          <span className="text-xs text-text-muted">
            {tagline.length}/160
          </span>
        </div>
        <Textarea
          id="tagline"
          placeholder="e.g., We're disrupting the disruption industry"
          className="min-h-20 bg-surface"
          maxLength={160}
          {...register('tagline')}
        />
        {errors.tagline && (
          <span className="text-xs text-rose">
            {errors.tagline.message}
          </span>
        )}
      </div>
    </div>
  )
}
