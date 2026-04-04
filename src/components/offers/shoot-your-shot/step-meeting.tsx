import { useFormContext } from 'react-hook-form'
import { Calendar, MapPin, MessageSquare, Plus, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { OfferFormData } from '@/lib/validations/offer-schema'

interface StepMeetingProps {
  onSkip: () => void
}

export function StepMeeting({ onSkip }: StepMeetingProps) {
  const { setValue, watch, register, formState: { errors } } = useFormContext<OfferFormData>()

  const meetingSlots = watch('meetingSlots') || []
  const personalNote = watch('personalNote') || ''

  function addSlot() {
    if (meetingSlots.length < 3) {
      setValue('meetingSlots', [...meetingSlots, ''], { shouldValidate: true })
    }
  }

  function removeSlot(index: number) {
    setValue(
      'meetingSlots',
      meetingSlots.filter((_: string, i: number) => i !== index),
      { shouldValidate: true },
    )
  }

  function updateSlot(index: number, value: string) {
    const updated = [...meetingSlots]
    updated[index] = value
    setValue('meetingSlots', updated, { shouldValidate: true })
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Time slots */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-text-muted" />
            Propose a Meeting
          </Label>
          <span className="text-xs text-text-muted">(optional)</span>
        </div>

        {meetingSlots.map((slot: string, i: number) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2"
          >
            <Input
              type="datetime-local"
              value={slot}
              onChange={(e) => updateSlot(i, e.target.value)}
              className="h-11 flex-1 bg-surface"
            />
            <button
              type="button"
              onClick={() => removeSlot(i)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg
                border border-border text-text-muted transition-colors
                hover:border-rose/40 hover:text-rose"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </motion.div>
        ))}

        {meetingSlots.length < 3 && (
          <button
            type="button"
            onClick={addSlot}
            className="flex items-center gap-1.5 text-sm text-gold hover:text-gold-light transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add time slot
          </button>
        )}
      </div>

      {/* Location */}
      <div className="flex flex-col gap-1.5">
        <Label className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-text-muted" />
          Location
          <span className="text-xs text-text-muted">(optional)</span>
        </Label>
        <Input
          {...register('meetingLocation')}
          placeholder="Coffee shop, Zoom link, your yacht..."
          className="h-11 bg-surface"
        />
      </div>

      {/* Personal note */}
      <div className="flex flex-col gap-1.5">
        <Label className="flex items-center gap-1.5">
          <MessageSquare className="h-4 w-4 text-text-muted" />
          The DM Slide
          <span className="text-xs text-text-muted">(optional)</span>
        </Label>
        <Textarea
          {...register('personalNote')}
          placeholder="Tell them why you're sliding in..."
          rows={3}
          className="resize-none bg-surface"
        />
        <div className="text-right text-xs text-text-muted">
          {personalNote.length}/1000
        </div>
      </div>

      {/* Skip link */}
      <button
        type="button"
        onClick={onSkip}
        className="text-sm text-text-muted hover:text-text-secondary transition-colors"
      >
        Skip this step — just send the money
      </button>
    </div>
  )
}
