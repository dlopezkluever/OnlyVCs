import { motion } from 'framer-motion'

import { cn } from '@/lib/utils'

interface StepIndicatorProps {
  steps: string[]
  currentStep: number
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex w-full items-center justify-center gap-0">
      {steps.map((label, i) => {
        const isCompleted = i < currentStep
        const isCurrent = i === currentStep

        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors',
                  isCompleted &&
                    'border-gold bg-gold text-background',
                  isCurrent &&
                    'border-rose bg-rose/20 text-rose',
                  !isCompleted &&
                    !isCurrent &&
                    'border-text-muted bg-transparent text-text-muted',
                )}
                animate={
                  isCurrent
                    ? {
                        boxShadow: [
                          '0 0 0px rgba(232,86,127,0)',
                          '0 0 12px rgba(232,86,127,0.4)',
                          '0 0 0px rgba(232,86,127,0)',
                        ],
                      }
                    : {}
                }
                transition={
                  isCurrent
                    ? { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.3 }
                }
              >
                {isCompleted ? '✓' : i + 1}
              </motion.div>
              <span
                className={cn(
                  'max-w-[80px] text-center text-xs',
                  isCompleted && 'text-gold',
                  isCurrent && 'font-medium text-text-primary',
                  !isCompleted && !isCurrent && 'text-text-muted',
                )}
              >
                {label}
              </span>
            </div>

            {/* Connecting line (skip after last step) */}
            {i < steps.length - 1 && (
              <div
                className={cn(
                  'mx-2 mb-5 h-px w-8 sm:w-12',
                  i < currentStep ? 'bg-gold' : 'bg-text-muted/40',
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
