import { Controller, useFormContext } from 'react-hook-form'

import { ImageUploadField } from '@/components/onboarding/image-upload-field'
import type { VcOnboardingData } from '@/lib/validations/onboarding-schema'

export function VcStep3() {
  const {
    control,
    formState: { errors },
  } = useFormContext<VcOnboardingData>()

  return (
    <div className="flex flex-col items-center gap-6">
      <Controller
        name="avatarFile"
        control={control}
        render={({ field }) => (
          <ImageUploadField
            label="Profile Photo"
            value={field.value}
            onChange={field.onChange}
            variant="avatar"
            optional
            error={errors.avatarFile?.message}
          />
        )}
      />

      <p className="max-w-xs text-center text-sm text-text-secondary">
        A face helps founders trust you. Optional though — mystery is seductive.
      </p>

      <button
        type="button"
        onClick={() => {
          // Just a visual cue — submitting without photo is handled by the parent
        }}
        className="text-xs text-text-muted underline-offset-2 hover:text-text-secondary hover:underline"
      >
        Skip for now
      </button>
    </div>
  )
}
