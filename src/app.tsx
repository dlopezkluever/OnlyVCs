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
    // Single listener handles INITIAL_SESSION (mount), SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email ?? '' })
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', session.user.id)
            .maybeSingle()
          if (profile) {
            setRole(profile.role)
          } else {
            setRole(null)
          }
        } else {
          setUser(null)
          setRole(null)
        }
      } finally {
        setLoading(false)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [setUser, setRole, setLoading])

  return <RouterProvider router={router} />
}
