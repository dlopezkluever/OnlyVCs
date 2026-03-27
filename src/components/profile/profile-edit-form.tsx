import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Save, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { IndustryMultiSelect } from '@/components/onboarding/industry-multi-select'
import { FUNDING_STAGES } from '@/lib/constants'
import {
  founderProfileEditSchema,
  vcProfileEditSchema,
  type FounderProfileEdit,
  type VcProfileEdit,
} from '@/lib/validations/profile-schema'
import type {
  ProfileData,
  FounderProfileData,
  VcProfileData,
} from '@/types/profile.types'

function formatStage(stage: string | null): string {
  if (!stage) return 'Vibing'
  return stage
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

interface ProfileEditFormProps {
  profile: ProfileData
  onSave: (updates: Record<string, unknown>) => Promise<void>
  onCancel: () => void
  isSaving: boolean
}

export function ProfileEditForm({
  profile,
  onSave,
  onCancel,
  isSaving,
}: ProfileEditFormProps) {
  if (profile.role === 'founder') {
    return (
      <FounderEditForm
        profile={profile as FounderProfileData}
        onSave={onSave}
        onCancel={onCancel}
        isSaving={isSaving}
      />
    )
  }
  return (
    <VcEditForm
      profile={profile as VcProfileData}
      onSave={onSave}
      onCancel={onCancel}
      isSaving={isSaving}
    />
  )
}

function FounderEditForm({
  profile,
  onSave,
  onCancel,
  isSaving,
}: {
  profile: FounderProfileData
  onSave: (updates: Record<string, unknown>) => Promise<void>
  onCancel: () => void
  isSaving: boolean
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FounderProfileEdit>({
    resolver: zodResolver(founderProfileEditSchema),
    defaultValues: {
      startupName: profile.startup_name ?? '',
      tagline: profile.tagline ?? '',
      industries: profile.industry ?? [],
      fundingStage: profile.funding_stage ?? 'pre-seed',
      targetRaise: profile.target_raise ?? 0,
      displayName: profile.display_name ?? '',
    },
  })

  async function onSubmit(data: FounderProfileEdit) {
    await onSave({
      startup_name: data.startupName,
      tagline: data.tagline || null,
      industry: data.industries,
      funding_stage: data.fundingStage,
      target_raise: data.targetRaise,
      display_name: data.displayName || null,
    })
  }

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={isSaving}
          className="rounded-full bg-gold text-background"
          size="sm"
        >
          <Save className="mr-1.5 h-3.5 w-3.5" />
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="rounded-full"
          size="sm"
        >
          <X className="mr-1.5 h-3.5 w-3.5" />
          Cancel
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="startupName">Startup Name</Label>
          <Input
            id="startupName"
            {...register('startupName')}
            className="bg-background"
          />
          {errors.startupName && (
            <span className="text-xs text-rose">{errors.startupName.message}</span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="displayName">Your Name</Label>
          <Input
            id="displayName"
            {...register('displayName')}
            className="bg-background"
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tagline">Tagline</Label>
        <Textarea
          id="tagline"
          {...register('tagline')}
          className="bg-background"
          rows={2}
          placeholder="Your elevator pitch in 160 chars..."
        />
        {errors.tagline && (
          <span className="text-xs text-rose">{errors.tagline.message}</span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fundingStage">Funding Stage</Label>
          <Controller
            name="fundingStage"
            control={control}
            render={({ field }) => (
              <select
                id="fundingStage"
                value={field.value}
                onChange={field.onChange}
                className="h-8 rounded-lg border border-border bg-background px-2.5 text-sm text-text-primary"
              >
                {FUNDING_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {formatStage(s)}
                  </option>
                ))}
              </select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="targetRaise">Target Raise ($)</Label>
          <Input
            id="targetRaise"
            type="number"
            {...register('targetRaise', { valueAsNumber: true })}
            className="bg-background"
          />
          {errors.targetRaise && (
            <span className="text-xs text-rose">{errors.targetRaise.message}</span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Industries</Label>
        <Controller
          name="industries"
          control={control}
          render={({ field }) => (
            <IndustryMultiSelect
              value={field.value}
              onChange={field.onChange}
              error={errors.industries?.message}
            />
          )}
        />
      </div>
    </motion.form>
  )
}

function VcEditForm({
  profile,
  onSave,
  onCancel,
  isSaving,
}: {
  profile: VcProfileData
  onSave: (updates: Record<string, unknown>) => Promise<void>
  onCancel: () => void
  isSaving: boolean
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VcProfileEdit>({
    resolver: zodResolver(vcProfileEditSchema),
    defaultValues: {
      fundName: profile.fund_name ?? '',
      investmentThesis: profile.investment_thesis ?? '',
      checkSizeMin: profile.check_size_min ?? 0,
      checkSizeMax: profile.check_size_max ?? 0,
      location: profile.location ?? '',
      displayName: profile.display_name ?? '',
    },
  })

  async function onSubmit(data: VcProfileEdit) {
    await onSave({
      fund_name: data.fundName,
      investment_thesis: data.investmentThesis || null,
      check_size_min: data.checkSizeMin,
      check_size_max: data.checkSizeMax,
      location: data.location || null,
      display_name: data.displayName || null,
    })
  }

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={isSaving}
          className="rounded-full bg-gold text-background"
          size="sm"
        >
          <Save className="mr-1.5 h-3.5 w-3.5" />
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="rounded-full"
          size="sm"
        >
          <X className="mr-1.5 h-3.5 w-3.5" />
          Cancel
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fundName">Fund Name</Label>
          <Input
            id="fundName"
            {...register('fundName')}
            className="bg-background"
          />
          {errors.fundName && (
            <span className="text-xs text-rose">{errors.fundName.message}</span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="displayName">Your Name</Label>
          <Input
            id="displayName"
            {...register('displayName')}
            className="bg-background"
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="investmentThesis">Investment Thesis</Label>
        <Textarea
          id="investmentThesis"
          {...register('investmentThesis')}
          className="bg-background"
          rows={3}
          placeholder="What gets you excited about a deal?"
        />
        {errors.investmentThesis && (
          <span className="text-xs text-rose">
            {errors.investmentThesis.message}
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="checkSizeMin">Min Check ($)</Label>
          <Input
            id="checkSizeMin"
            type="number"
            {...register('checkSizeMin', { valueAsNumber: true })}
            className="bg-background"
          />
          {errors.checkSizeMin && (
            <span className="text-xs text-rose">
              {errors.checkSizeMin.message}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="checkSizeMax">Max Check ($)</Label>
          <Input
            id="checkSizeMax"
            type="number"
            {...register('checkSizeMax', { valueAsNumber: true })}
            className="bg-background"
          />
          {errors.checkSizeMax && (
            <span className="text-xs text-rose">
              {errors.checkSizeMax.message}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          {...register('location')}
          className="bg-background"
          placeholder="Where are you based?"
        />
      </div>
    </motion.form>
  )
}
