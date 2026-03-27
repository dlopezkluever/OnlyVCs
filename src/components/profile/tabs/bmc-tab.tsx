import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useBmc, type BmcData } from '@/hooks/use-bmc'

interface BmcTabProps {
  founderId: string
  isOwnProfile: boolean
}

const EMPTY_BMC: BmcData = {
  problem: null,
  solution: null,
  key_partners: null,
  key_activities: null,
  value_propositions: null,
  customer_relationships: null,
  customer_segments: null,
  channels: null,
  revenue_streams: null,
  cost_structure: null,
}

type BmcKey = keyof BmcData

interface BmcField {
  key: BmcKey
  label: string
}

// Row 1: top 3
// Row 2: middle 3
// Row 3: 2 cells (customer_segments, channels)
// Row 4: bottom 2-col split (cost_structure, revenue_streams)
const ROW_1: BmcField[] = [
  { key: 'problem', label: 'Problem' },
  { key: 'solution', label: 'Solution' },
  { key: 'value_propositions', label: 'Value Propositions' },
]

const ROW_2: BmcField[] = [
  { key: 'key_partners', label: 'Key Partners' },
  { key: 'key_activities', label: 'Key Activities' },
  { key: 'customer_relationships', label: 'Customer Relationships' },
]

const ROW_3: BmcField[] = [
  { key: 'customer_segments', label: 'Customer Segments' },
  { key: 'channels', label: 'Channels' },
]

const ROW_4: BmcField[] = [
  { key: 'cost_structure', label: 'Cost Structure' },
  { key: 'revenue_streams', label: 'Revenue Streams' },
]

function BmcCell({
  field,
  value,
  isEditing,
  onChange,
}: {
  field: BmcField
  value: string | null
  isEditing: boolean
  onChange: (key: BmcKey, val: string) => void
}) {
  return (
    <div className="flex flex-col rounded-lg border border-border bg-surface p-3">
      <span className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-gold/80">
        {field.label}
      </span>
      {isEditing ? (
        <Textarea
          value={value ?? ''}
          onChange={(e) => onChange(field.key, e.target.value)}
          placeholder={`Describe your ${field.label.toLowerCase()}...`}
          className="min-h-[80px] resize-none border-none bg-transparent p-0 text-sm text-text-primary focus-visible:ring-0"
        />
      ) : (
        <p className="whitespace-pre-wrap text-sm text-text-secondary">
          {value || <span className="italic text-text-muted/50">Not yet defined</span>}
        </p>
      )}
    </div>
  )
}

export function BmcTab({ founderId, isOwnProfile }: BmcTabProps) {
  const { bmc, isLoading, error, saveBmc, isSaving } = useBmc(founderId)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<BmcData>(EMPTY_BMC)
  const [saveError, setSaveError] = useState<string | null>(null)

  function handleStartEdit() {
    setFormData(bmc ?? EMPTY_BMC)
    setSaveError(null)
    setIsEditing(true)
  }

  function handleDiscard() {
    setFormData(bmc ?? EMPTY_BMC)
    setSaveError(null)
    setIsEditing(false)
  }

  async function handleSave() {
    setSaveError(null)
    const success = await saveBmc(formData)
    if (success) {
      setIsEditing(false)
    } else {
      setSaveError(error ?? 'Failed to save')
    }
  }

  function handleFieldChange(key: BmcKey, val: string) {
    setFormData((prev) => ({ ...prev, [key]: val || null }))
  }

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-lg border border-border bg-surface"
          />
        ))}
        <div className="h-28 animate-pulse rounded-lg border border-border bg-surface md:col-span-3" />
      </div>
    )
  }

  // Visitor with no BMC
  if (!bmc && !isOwnProfile) {
    return (
      <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-border bg-surface p-8">
        <p className="text-center text-sm text-text-muted">
          This founder hasn't filled out their Business Model Canvas yet.
        </p>
      </div>
    )
  }

  const data = isEditing ? formData : (bmc ?? EMPTY_BMC)

  function renderRow(fields: BmcField[]) {
    return fields.map((field) => (
      <BmcCell
        key={field.key}
        field={field}
        value={data[field.key]}
        isEditing={isEditing}
        onChange={handleFieldChange}
      />
    ))
  }

  return (
    <div className={isEditing ? 'pb-20' : undefined}>
      {/* Header with Edit button */}
      {isOwnProfile && !isEditing && (
        <div className="mb-3 flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={handleStartEdit}
            className="border-gold/30 text-gold hover:bg-gold/10"
          >
            <Pencil className="mr-1 h-3.5 w-3.5" />
            Edit Canvas
          </Button>
        </div>
      )}

      {/* Canvas Grid */}
      <div className="flex flex-col gap-3">
        {/* Row 1: 3 cols */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {renderRow(ROW_1)}
        </div>

        {/* Row 2: 3 cols */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {renderRow(ROW_2)}
        </div>

        {/* Row 3: 2 cells */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {renderRow(ROW_3)}
        </div>

        {/* Row 4: Cost Structure + Revenue Streams (2-col split) */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {renderRow(ROW_4)}
        </div>
      </div>

      {/* Error display */}
      {saveError && (
        <p className="mt-2 text-center text-xs text-rose">{saveError}</p>
      )}

      {/* Sticky save/discard bar */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur-sm"
          >
            <div className="mx-auto flex max-w-3xl items-center justify-between">
              <Button
                variant="outline"
                onClick={handleDiscard}
                disabled={isSaving}
              >
                Discard
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-gold text-black hover:bg-gold/90"
              >
                {isSaving ? 'Saving...' : 'Save Canvas'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
