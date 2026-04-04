import { useState } from 'react'
import { Slider } from '@base-ui/react/slider'
import { motion, AnimatePresence } from 'framer-motion'

import { SLIDER_LABELS } from '@/lib/constants'
import { formatCurrency } from '@/lib/format'
import { Input } from '@/components/ui/input'

/** Walk SLIDER_LABELS from highest to lowest, return first matching label */
export function getSliderLabel(amount: number): string {
  for (let i = SLIDER_LABELS.length - 1; i >= 0; i--) {
    if (amount >= SLIDER_LABELS[i].amount) return SLIDER_LABELS[i].label
  }
  return ''
}

/** Strip non-digits and parse to integer (0 if empty) */
export function parseManualInput(raw: string): number {
  const digits = raw.replace(/[^0-9]/g, '')
  return digits ? parseInt(digits, 10) : 0
}

/** Clamp value to maxAmount if it exceeds the slider range */
export function clampToMax(value: number, maxAmount: number): number {
  return value > maxAmount ? maxAmount : value
}

interface InvestmentSliderProps {
  value: number
  onChange: (value: number) => void
  maxAmount: number // founder's target_raise
}

export function InvestmentSlider({ value, onChange, maxAmount }: InvestmentSliderProps) {
  const [manualMode, setManualMode] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      {/* Current amount display */}
      <div className="text-center">
        <p className="text-3xl font-bold text-gold">
          {formatCurrency(value)}
        </p>
        <AnimatePresence mode="wait">
          {value > 0 && (
            <motion.p
              key={getSliderLabel(value)}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-1 text-sm italic text-text-secondary"
            >
              {getSliderLabel(value)}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Slider (hidden when in manual mode) */}
      {!manualMode && (
        <Slider.Root
          value={value}
          onValueChange={(val) => onChange(val as number)}
          min={0}
          max={maxAmount}
          step={Math.max(1000, Math.round(maxAmount / 100))}
          className="relative flex w-full touch-none items-center py-4"
        >
          <Slider.Control className="flex w-full items-center">
            <Slider.Track className="relative h-2 w-full rounded-full bg-surface-raised">
              <Slider.Indicator className="absolute h-full rounded-full gradient-slider" />
              <Slider.Thumb
                className="block h-5 w-5 rounded-full border-2 border-gold bg-surface shadow-md
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50
                  active:scale-110 transition-transform"
              />
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>
      )}

      {/* Slider range labels */}
      {!manualMode && (
        <div className="flex justify-between text-xs text-text-muted">
          <span>$0</span>
          <span>{formatCurrency(maxAmount)}</span>
        </div>
      )}

      {/* "Go further" toggle / manual input */}
      {!manualMode ? (
        <button
          type="button"
          onClick={() => setManualMode(true)}
          className="text-sm text-gold hover:text-gold-light transition-colors"
        >
          Want to go further? Type your own amount...
        </button>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
              $
            </span>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="1,000,000"
              value={value ? value.toLocaleString('en-US') : ''}
              onChange={(e) => onChange(parseManualInput(e.target.value))}
              className="h-14 pl-7 text-center text-2xl font-bold tracking-wide bg-surface"
              autoFocus
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onChange(clampToMax(value, maxAmount))
              setManualMode(false)
            }}
            className="text-sm text-text-muted hover:text-text-secondary transition-colors"
          >
            Back to slider
          </button>
        </div>
      )}
    </div>
  )
}
