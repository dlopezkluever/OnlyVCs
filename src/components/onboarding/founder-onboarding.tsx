import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useImageUpload } from '@/hooks/use-image-upload'
import { StepIndicator } from '@/components/onboarding/step-indicator'
import { FounderStep1 } from '@/components/onboarding/founder-step-1'
import { FounderStep2 } from '@/components/onboarding/founder-step-2'
import { FounderStep3 } from '@/components/onboarding/founder-step-3'
import {
  founderOnboardingSchema,
  FOUNDER_STEP_FIELDS,
  type FounderOnboardingData,
} from '@/lib/validations/onboarding-schema'

const STEPS = ['The Pitch', 'Look Good', 'The Ask']

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 200 : -200,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction < 0 ? 200 : -200,
    opacity: 0,
  }),
}

export function FounderOnboarding() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [serverError, setServerError] = useState('')

  const avatarUpload = useImageUpload('avatars')
  const coverUpload = useImageUpload('covers')
  const isSubmitting = avatarUpload.isUploading || coverUpload.isUploading

  const form = useForm<FounderOnboardingData>({
    resolver: zodResolver(founderOnboardingSchema),
    defaultValues: {
      startupName: '',
      industries: [],
      fundingStage: undefined,
      avatarFile: null,
      coverFile: null,
      tagline: '',
      targetRaise: 0,
    },
    mode: 'onTouched',
  })

  async function goNext() {
    const fields = FOUNDER_STEP_FIELDS[currentStep]
    const valid = await form.trigger(fields)
    if (!valid) return

    setDirection(1)
    setCurrentStep((s) => s + 1)
  }

  function goBack() {
    setDirection(-1)
    setCurrentStep((s) => s - 1)
  }

  async function onSubmit(data: FounderOnboardingData) {
    if (!user) return

    setServerError('')

    // Upload images
    let avatarUrl: string | null = null
    let coverUrl: string | null = null

    if (data.avatarFile) {
      avatarUrl = await avatarUpload.upload(data.avatarFile)
      if (!avatarUrl) {
        setServerError(avatarUpload.error ?? 'Avatar upload failed')
        return
      }
    }

    if (data.coverFile) {
      coverUrl = await coverUpload.upload(data.coverFile)
      if (!coverUrl) {
        setServerError(coverUpload.error ?? 'Cover upload failed')
        return
      }
    }

    // Insert founder_profiles first (this is what the onboarding guard checks)
    const { error: insertError } = await supabase
      .from('founder_profiles')
      .insert({
        id: user.id,
        startup_name: data.startupName,
        tagline: data.tagline || null,
        industry: data.industries,
        funding_stage: data.fundingStage,
        target_raise: data.targetRaise,
      })

    if (insertError) {
      setServerError(insertError.message)
      return
    }

    // Update profiles with display name and image URLs
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        display_name: data.startupName,
        ...(avatarUrl && { avatar_url: avatarUrl }),
        ...(coverUrl && { cover_url: coverUrl }),
      })
      .eq('id', user.id)

    if (updateError) {
      // Non-fatal: founder_profiles row exists so they're "onboarded"
      console.error('Profile update failed:', updateError.message)
    }

    navigate('/dashboard')
  }

  const stepComponents = [<FounderStep1 />, <FounderStep2 />, <FounderStep3 />]
  const isLastStep = currentStep === STEPS.length - 1

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-8">
      <div className="mb-2 text-center">
        <h1 className="text-2xl font-bold text-text-primary">
          Tell Us About Your Baby
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Set up your founder profile in 3 quick steps
        </p>
      </div>

      <div className="mb-8 mt-6">
        <StepIndicator steps={STEPS} currentStep={currentStep} />
      </div>

      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="relative min-h-[320px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.4, ease: 'easeInOut' }}
              >
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-text-primary">
                    {STEPS[currentStep]}
                  </h2>
                  {currentStep === 2 && (
                    <p className="text-sm text-text-secondary">
                      Don't be shy. VCs love ambition.
                    </p>
                  )}
                </div>
                {stepComponents[currentStep]}
              </motion.div>
            </AnimatePresence>
          </div>

          {serverError && (
            <div className="mt-4 rounded-lg border border-rose/30 bg-rose/10 px-3 py-2 text-sm text-rose">
              {serverError}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              disabled={currentStep === 0}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary disabled:invisible"
            >
              Back
            </button>

            {isLastStep ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-full bg-gold px-8 py-2.5 text-sm font-semibold text-background transition-all hover:shadow-[0_0_20px_rgba(212,168,83,0.3)] disabled:opacity-50"
              >
                {isSubmitting ? 'Setting up your profile...' : "Let's Go"}
              </button>
            ) : (
              <button
                type="button"
                onClick={goNext}
                className="rounded-full bg-gold px-8 py-2.5 text-sm font-semibold text-background transition-all hover:shadow-[0_0_20px_rgba(212,168,83,0.3)]"
              >
                Next
              </button>
            )}
          </div>
        </form>
      </FormProvider>
    </div>
  )
}
