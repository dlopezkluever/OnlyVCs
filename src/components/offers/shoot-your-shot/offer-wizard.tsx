import { useCallback, useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { Modal, ModalHeader } from '@/components/ui/modal'
import { BottomSheet, BottomSheetHeader } from '@/components/ui/bottom-sheet'
import { StepIndicator } from '@/components/onboarding/step-indicator'
import { StepInvestment } from '@/components/offers/shoot-your-shot/step-investment'
import { StepDealStructure } from '@/components/offers/shoot-your-shot/step-deal-structure'
import { StepMeeting } from '@/components/offers/shoot-your-shot/step-meeting'
import { StepReview } from '@/components/offers/shoot-your-shot/step-review'
import {
  stepInvestmentSchema,
  stepDealStructureSchema,
  stepMeetingSchema,
  type OfferFormData,
} from '@/lib/validations/offer-schema'

interface OfferWizardProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  founderId: string
  targetRaise: number
}

const STEPS = ['The Bag', 'The Deal', 'The Meet', 'Review']

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 200 : -200, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction < 0 ? 200 : -200, opacity: 0 }),
}

function OfferWizardForm({
  onClose,
  founderId,
  targetRaise,
}: {
  onClose: () => void
  founderId: string
  targetRaise: number
}) {
  const user = useAuthStore((s) => s.user)
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const form = useForm<OfferFormData>({
    defaultValues: {
      amount: 0,
      dealType: undefined as unknown as OfferFormData['dealType'],
      meetingSlots: [],
      meetingLocation: '',
      personalNote: '',
    },
    mode: 'onTouched',
  })

  async function goNext() {
    const values = form.getValues()

    // Per-step validation using the individual Zod schemas
    if (currentStep === 0) {
      const result = stepInvestmentSchema.safeParse({ amount: values.amount })
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          form.setError(issue.path[0] as keyof OfferFormData, { message: issue.message })
        })
        return
      }
    }

    if (currentStep === 1) {
      // Build deal structure object with only the relevant fields
      const dealData: Record<string, unknown> = { dealType: values.dealType }
      const dealFields = [
        'equity_percent', 'cash_amount', 'repayment_cap',
        'revenue_share_percent', 'milestone_description', 'trigger_condition',
        'valuation_cap', 'discount_rate',
      ] as const
      for (const field of dealFields) {
        if (values[field] != null && values[field] !== '') {
          dealData[field] = values[field]
        }
      }
      const result = stepDealStructureSchema.safeParse(dealData)
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          const path = issue.path[0] as keyof OfferFormData
          form.setError(path === 'dealType' ? 'dealType' : path, { message: issue.message })
        })
        return
      }
    }

    // Step 2 (meeting) — no required validation, just schema shape check
    if (currentStep === 2) {
      const result = stepMeetingSchema.safeParse({
        meetingSlots: values.meetingSlots?.filter(Boolean) || [],
        meetingLocation: values.meetingLocation,
        personalNote: values.personalNote,
      })
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          form.setError(issue.path[0] as keyof OfferFormData, { message: issue.message })
        })
        return
      }
    }

    setDirection(1)
    setCurrentStep((s) => s + 1)
  }

  function goBack() {
    setDirection(-1)
    setCurrentStep((s) => s - 1)
  }

  async function onSubmit() {
    if (!user) return

    setIsSubmitting(true)
    setServerError('')

    const values = form.getValues()
    const filledSlots = (values.meetingSlots || []).filter(Boolean)

    const { error } = await supabase.from('offers').insert({
      vc_id: user.id,
      founder_id: founderId,
      amount: values.amount,
      deal_type: values.dealType,
      // Deal-specific fields (nulls for irrelevant ones)
      equity_percent: values.equity_percent ?? null,
      cash_amount: values.cash_amount ?? null,
      repayment_cap: values.repayment_cap ?? null,
      revenue_share_percent: values.revenue_share_percent ?? null,
      milestone_description: values.milestone_description ?? null,
      trigger_condition: values.trigger_condition ?? null,
      valuation_cap: values.valuation_cap ?? null,
      discount_rate: values.discount_rate ?? null,
      // Meeting fields
      meeting_slot_1: filledSlots[0] ? new Date(filledSlots[0]).toISOString() : null,
      meeting_slot_2: filledSlots[1] ? new Date(filledSlots[1]).toISOString() : null,
      meeting_slot_3: filledSlots[2] ? new Date(filledSlots[2]).toISOString() : null,
      meeting_location: values.meetingLocation || null,
      personal_note: values.personalNote || null,
    })

    setIsSubmitting(false)

    if (error) {
      if (error.message.includes('idx_offers_unique_pending')) {
        setServerError("You already have a pending offer with this founder. Play it cool.")
      } else {
        setServerError(error.message)
      }
      return
    }

    toast.success("Offer sent. Try not to refresh every 30 seconds. 👀")
    onClose()
  }

  const isLastStep = currentStep === STEPS.length - 1

  const stepComponents = [
    <StepInvestment key="investment" targetRaise={targetRaise} />,
    <StepDealStructure key="deal" />,
    <StepMeeting key="meeting" onSkip={() => { setDirection(1); setCurrentStep(3) }} />,
    <StepReview key="review" />,
  ]

  return (
    <FormProvider {...form}>
      <div className="flex flex-col">
        <div className="mb-6">
          <StepIndicator steps={STEPS} currentStep={currentStep} />
        </div>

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
              <div className="mb-3">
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

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            disabled={currentStep === 0}
            className="rounded-full px-5 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary disabled:invisible"
          >
            Back
          </button>

          {isLastStep ? (
            <motion.button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting}
              whileTap={{ scale: 0.98 }}
              className="rounded-full bg-gold px-8 py-2.5 text-sm font-semibold text-background transition-all hover:shadow-[0_0_20px_rgba(212,168,83,0.3)] disabled:opacity-50"
            >
              {isSubmitting ? 'Sending...' : 'Send the Term Sheet 💌'}
            </motion.button>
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
      </div>
    </FormProvider>
  )
}

export function OfferWizard({ open, onOpenChange, founderId, targetRaise }: OfferWizardProps) {
  const close = useCallback(() => onOpenChange(false), [onOpenChange])

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const content = (
    <OfferWizardForm
      onClose={close}
      founderId={founderId}
      targetRaise={targetRaise}
    />
  )

  if (isMobile) {
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange}>
        <BottomSheetHeader title="Shoot Your Shot 💰" onClose={close} />
        {content}
      </BottomSheet>
    )
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalHeader title="Shoot Your Shot 💰" onClose={close} />
      {content}
    </Modal>
  )
}
