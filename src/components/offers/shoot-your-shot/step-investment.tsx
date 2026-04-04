import { useFormContext } from 'react-hook-form'

import { InvestmentSlider } from '@/components/offers/investment-slider'
import type { OfferFormData } from '@/lib/validations/offer-schema'

interface StepInvestmentProps {
  targetRaise: number
}

export function StepInvestment({ targetRaise }: StepInvestmentProps) {
  const { setValue, watch, formState: { errors } } = useFormContext<OfferFormData>()

  const amount = watch('amount')

  return (
    <div className="flex flex-col gap-4">
      <InvestmentSlider
        value={amount}
        onChange={(val) => setValue('amount', val, { shouldValidate: true })}
        maxAmount={targetRaise}
      />
      {errors.amount && (
        <span className="text-center text-xs text-rose">
          {errors.amount.message}
        </span>
      )}
    </div>
  )
}
