import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useImageUpload } from '@/hooks/use-image-upload'
import { StepIndicator } from '@/components/onboarding/step-indicator'
import { VcStep1 } from '@/components/onboarding/vc-step-1'
import { VcStep2 } from '@/components/onboarding/vc-step-2'
import { VcStep3 } from '@/components/onboarding/vc-step-3'
import {
  vcOnboardingSchema,
  VC_STEP_FIELDS,
  type VcOnboardingData,
} from '@/lib/validations/onboarding-schema'

const STEPS = ['The Money', 'Your Thesis', 'Your Angle']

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

export function VcOnboarding() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [serverError, setServerError] = useState('')

  const avatarUpload = useImageUpload('avatars')

  const form = useForm<VcOnboardingData>({
    resolver: zodResolver(vcOnboardingSchema),
    defaultValues: {
      fundName: '',
      checkSizeMin: 0,
      checkSizeMax: 0,
      investmentThesis: '',
      location: '',
      avatarFile: null,
    },
    mode: 'onTouched',
  })

  async function goNext() {
    const fields = VC_STEP_FIELDS[currentStep]
    const valid = await form.trigger(fields)
    if (!valid) return

    setDirection(1)
    setCurrentStep((s) => s + 1)
  }

  function goBack() {
    setDirection(-1)
    setCurrentStep((s) => s - 1)
  }

  async function onSubmit(data: VcOnboardingData) {
    if (!user) return

    setServerError('')

    // Upload avatar if provided
    let avatarUrl: string | null = null
    if (data.avatarFile) {
      avatarUrl = await avatarUpload.upload(data.avatarFile)
      if (!avatarUrl) {
        setServerError(avatarUpload.error ?? 'Avatar upload failed')
        return
      }
    }

    // Insert vc_profiles first (this is what the onboarding guard checks)
    const { error: insertError } = await supabase
      .from('vc_profiles')
      .insert({
        id: user.id,
        fund_name: data.fundName,
        check_size_min: data.checkSizeMin,
        check_size_max: data.checkSizeMax,
        investment_thesis: data.investmentThesis || null,
        location: data.location || null,
      })

    if (insertError) {
      setServerError(insertError.message)
      return
    }

    // Update profiles with display name and avatar
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        display_name: data.fundName,
        ...(avatarUrl && { avatar_url: avatarUrl }),
      })
      .eq('id', user.id)

    if (updateError) {
      console.error('Profile update failed:', updateError.message)
    }

    navigate('/dashboard')
  }

  const stepComponents = [<VcStep1 />, <VcStep2 />, <VcStep3 />]
  const isLastStep = currentStep === STEPS.length - 1

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-8">
      <div className="mb-2 text-center">
        <h1 className="text-2xl font-bold text-text-primary">
          Set Up Your Fund Profile
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Let founders know what you're looking for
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
                disabled={avatarUpload.isUploading}
                className="rounded-full bg-gold px-8 py-2.5 text-sm font-semibold text-background transition-all hover:shadow-[0_0_20px_rgba(212,168,83,0.3)] disabled:opacity-50"
              >
                {avatarUpload.isUploading
                  ? 'Setting up your profile...'
                  : 'Start Scouting'}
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
