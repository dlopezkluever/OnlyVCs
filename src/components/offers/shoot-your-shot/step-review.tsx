import { useFormContext } from 'react-hook-form'

import { formatCurrency } from '@/lib/format'
import { DEAL_TYPE_CONFIG } from '@/components/offers/deal-type-tile'
import type { OfferFormData } from '@/lib/validations/offer-schema'

export function StepReview() {
  const { watch } = useFormContext<OfferFormData>()
  const data = watch()

  const dealConfig = DEAL_TYPE_CONFIG.find((d) => d.value === data.dealType)
  const filledSlots = (data.meetingSlots || []).filter(Boolean)

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-text-secondary">
        Look it over before you shoot your shot.
      </p>

      {/* Investment Amount */}
      <ReviewSection title="Investment">
        <p className="text-2xl font-bold text-gold">{formatCurrency(data.amount)}</p>
      </ReviewSection>

      {/* Deal Structure */}
      <ReviewSection title="Deal Type">
        <div className="flex items-center gap-2">
          {dealConfig && (
            <>
              <dealConfig.icon className="h-4 w-4 text-gold" />
              <span className="font-medium">{dealConfig.label}</span>
            </>
          )}
        </div>
        {/* Deal-specific details */}
        <div className="mt-2 flex flex-col gap-1 text-sm text-text-secondary">
          {data.equity_percent != null && <Detail label="Equity" value={`${data.equity_percent}%`} />}
          {data.cash_amount != null && <Detail label="Cash" value={formatCurrency(data.cash_amount)} />}
          {data.revenue_share_percent != null && <Detail label="Rev Share" value={`${data.revenue_share_percent}%`} />}
          {data.repayment_cap != null && <Detail label="Repayment Cap" value={formatCurrency(data.repayment_cap)} />}
          {data.valuation_cap != null && <Detail label="Val Cap" value={formatCurrency(data.valuation_cap)} />}
          {data.discount_rate != null && <Detail label="Discount" value={`${data.discount_rate}%`} />}
          {data.milestone_description && <Detail label="Milestone" value={data.milestone_description} />}
          {data.trigger_condition && <Detail label="Trigger" value={data.trigger_condition} />}
        </div>
      </ReviewSection>

      {/* Meeting (if any) */}
      {(filledSlots.length > 0 || data.meetingLocation || data.personalNote) && (
        <ReviewSection title="Meeting">
          {filledSlots.length > 0 && (
            <div className="flex flex-col gap-1 text-sm text-text-secondary">
              {filledSlots.map((slot, i) => (
                <Detail key={i} label={`Slot ${i + 1}`} value={new Date(slot).toLocaleString()} />
              ))}
            </div>
          )}
          {data.meetingLocation && <Detail label="Location" value={data.meetingLocation} />}
          {data.personalNote && (
            <div className="mt-2">
              <p className="text-xs text-text-muted">Your DM:</p>
              <p className="mt-0.5 text-sm italic text-text-secondary">"{data.personalNote}"</p>
            </div>
          )}
        </ReviewSection>
      )}
    </div>
  )
}

function ReviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface-raised p-4">
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
        {title}
      </h4>
      {children}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-text-muted">{label}</span>
      <span className="text-text-primary">{value}</span>
    </div>
  )
}
