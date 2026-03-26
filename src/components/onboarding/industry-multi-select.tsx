import { INDUSTRIES } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface IndustryMultiSelectProps {
  value: string[]
  onChange: (industries: string[]) => void
  error?: string
  maxSelections?: number
}

export function IndustryMultiSelect({
  value,
  onChange,
  error,
  maxSelections = 5,
}: IndustryMultiSelectProps) {
  const standard = INDUSTRIES.filter((i) => i.category === 'standard')
  const satirical = INDUSTRIES.filter((i) => i.category === 'satirical')
  const atMax = value.length >= maxSelections

  function toggle(label: string) {
    if (value.includes(label)) {
      onChange(value.filter((v) => v !== label))
    } else if (!atMax) {
      onChange([...value, label])
    }
  }

  function renderTag(industry: (typeof INDUSTRIES)[number]) {
    const selected = value.includes(industry.label)
    const disabled = atMax && !selected

    return (
      <button
        key={industry.label}
        type="button"
        onClick={() => toggle(industry.label)}
        disabled={disabled}
        className={cn(
          'rounded-full border px-3 py-1.5 text-sm transition-all',
          selected
            ? 'border-gold bg-gold/15 text-gold'
            : 'border-border bg-surface text-text-secondary hover:border-gold/40 hover:text-text-primary',
          disabled && 'cursor-not-allowed opacity-40',
        )}
      >
        {industry.label}
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {standard.map(renderTag)}
      </div>

      <div className="flex items-center gap-2 py-1">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs italic text-text-muted">
          ...or if we're being honest
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="flex flex-wrap gap-2">
        {satirical.map(renderTag)}
      </div>

      <div className="flex items-center justify-between">
        <span
          className={cn(
            'text-xs',
            atMax ? 'text-gold' : 'text-text-muted',
          )}
        >
          {value.length}/{maxSelections} selected
        </span>
        {error && (
          <span className="text-xs text-rose">{error}</span>
        )}
      </div>
    </div>
  )
}
