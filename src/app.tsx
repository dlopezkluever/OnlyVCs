import { useEffect } from 'react'
import { RouterProvider } from 'react-router'

import { router } from '@/routes'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'

export function App() {
  const setUser = useAuthStore((s) => s.setUser)
  const setRole = useAuthStore((s) => s.setRole)
  const setLoading = useAuthStore((s) => s.setLoading)

  useEffect(() => {
    // Single listener handles INITIAL_SESSION (mount), SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED.
    // IMPORTANT: callback is intentionally NOT async — setLoading(false) must fire
    // synchronously so AuthGuard never blocks on a database query.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? '' })
        // Fetch role in background — never blocks auth resolution
        supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .maybeSingle()
          .then(({ data: profile }) => {
            setRole(profile?.role ?? null)
          })
          .catch(() => {
            setRole(null)
          })
      } else {
        setUser(null)
        setRole(null)
      }
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [setUser, setRole, setLoading])

  return <RouterProvider router={router} />
}
