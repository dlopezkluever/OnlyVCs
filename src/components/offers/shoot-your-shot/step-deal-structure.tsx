import { useFormContext } from 'react-hook-form'
import { AnimatePresence, motion } from 'framer-motion'

import { DealTypeTileGrid } from '@/components/offers/deal-type-tile'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { OfferFormData } from '@/lib/validations/offer-schema'
import type { DealType } from '@/types/common.types'

export function StepDealStructure() {
  const { setValue, watch, formState: { errors } } = useFormContext<OfferFormData>()
  const dealType = watch('dealType')

  function handleSelect(type: DealType) {
    setValue('dealType', type, { shouldValidate: true })
    // Clear previous deal-type-specific fields
    setValue('equity_percent', undefined)
    setValue('cash_amount', undefined)
    setValue('repayment_cap', undefined)
    setValue('revenue_share_percent', undefined)
    setValue('milestone_description', undefined)
    setValue('trigger_condition', undefined)
    setValue('valuation_cap', undefined)
    setValue('discount_rate', undefined)
  }

  return (
    <div className="flex flex-col gap-5">
      <DealTypeTileGrid selected={dealType} onSelect={handleSelect} />

      {/* Error for no selection */}
      {errors.dealType && (
        <span className="text-xs text-rose">{errors.dealType.message}</span>
      )}

      {/* Conditional fields per deal type */}
      <AnimatePresence mode="wait">
        {dealType && (
          <motion.div
            key={dealType}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-4 overflow-hidden"
          >
            {/* EQUITY */}
            {dealType === 'equity' && (
              <NumericField
                name="equity_percent"
                label="Equity %"
                placeholder="e.g. 10"
                suffix="%"
              />
            )}

            {/* CASH-EQUITY HYBRID */}
            {dealType === 'cash-equity-hybrid' && (
              <>
                <CurrencyField name="cash_amount" label="Cash Amount" placeholder="250,000" />
                <NumericField name="equity_percent" label="Equity %" placeholder="e.g. 5" suffix="%" />
              </>
            )}

            {/* ROYALTY */}
            {dealType === 'royalty' && (
              <>
                <NumericField
                  name="revenue_share_percent"
                  label="Revenue Share %"
                  placeholder="e.g. 3"
                  suffix="%"
                />
                <CurrencyField name="repayment_cap" label="Repayment Cap" placeholder="500,000" />
              </>
            )}

            {/* CONTINGENT */}
            {dealType === 'contingent' && (
              <>
                <TextField name="milestone_description" label="Milestone" placeholder="e.g. Reach 10K MAU" />
                <TextField name="trigger_condition" label="Trigger Condition" placeholder="e.g. Verified by analytics dashboard" />
              </>
            )}

            {/* SAFE */}
            {dealType === 'safe' && (
              <>
                <CurrencyField name="valuation_cap" label="Valuation Cap" placeholder="5,000,000" />
                <NumericField name="discount_rate" label="Discount Rate %" placeholder="e.g. 20" suffix="%" />
              </>
            )}

            {/* CONVERTIBLE */}
            {dealType === 'convertible' && (
              <>
                <CurrencyField name="valuation_cap" label="Valuation Cap" placeholder="5,000,000" />
                <NumericField name="discount_rate" label="Discount Rate %" placeholder="e.g. 20" suffix="%" />
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Reusable field helpers (local to this file) ──

function NumericField({ name, label, placeholder, suffix }: {
  name: keyof OfferFormData
  label: string
  placeholder: string
  suffix?: string
}) {
  const { register, formState: { errors } } = useFormContext<OfferFormData>()
  const error = errors[name]

  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <div className="relative">
        <Input
          {...register(name, { valueAsNumber: true })}
          type="number"
          placeholder={placeholder}
          className="h-11 bg-surface"
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
            {suffix}
          </span>
        )}
      </div>
      {error && <span className="text-xs text-rose">{error.message}</span>}
    </div>
  )
}

function CurrencyField({ name, label, placeholder }: {
  name: keyof OfferFormData
  label: string
  placeholder: string
}) {
  const { setValue, watch, formState: { errors } } = useFormContext<OfferFormData>()
  const value = watch(name) as number | undefined
  const error = errors[name]

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    const num = raw ? parseInt(raw, 10) : 0
    setValue(name, num, { shouldValidate: true })
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
        <Input
          type="text"
          inputMode="numeric"
          placeholder={placeholder}
          value={value ? value.toLocaleString('en-US') : ''}
          onChange={handleChange}
          className="h-11 bg-surface pl-7"
        />
      </div>
      {error && <span className="text-xs text-rose">{error.message}</span>}
    </div>
  )
}

function TextField({ name, label, placeholder }: {
  name: keyof OfferFormData
  label: string
  placeholder: string
}) {
  const { register, formState: { errors } } = useFormContext<OfferFormData>()
  const error = errors[name]

  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <Textarea
        {...register(name)}
        placeholder={placeholder}
        rows={2}
        className="resize-none bg-surface"
      />
      {error && <span className="text-xs text-rose">{error.message}</span>}
    </div>
  )
}
