import { useEffect, useRef } from 'react'

import { supabase } from '@/lib/supabase'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

type PostgresEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*'

interface UseRealtimeOptions {
  table: string
  schema?: string
  event?: PostgresEvent
  filter?: string
  onPayload: (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => void
  enabled?: boolean
}

export function useRealtime({
  table,
  schema = 'public',
  event = '*',
  filter,
  onPayload,
  enabled = true,
}: UseRealtimeOptions) {
  const callbackRef = useRef(onPayload)
  useEffect(() => {
    callbackRef.current = onPayload
  })

  useEffect(() => {
    if (!enabled) return

    const channelName = `rt-${table}-${event}-${filter ?? 'all'}`

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes' as const,
        { event, schema, table, filter } as Record<string, unknown>,
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          callbackRef.current(payload)
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [table, schema, event, filter, enabled])
}
