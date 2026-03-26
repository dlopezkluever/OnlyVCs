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
    // Check current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? '' })
        // Fetch profile to get role
        supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single()
          .then(({ data: profile }) => {
            if (profile) {
              setRole(profile.role)
            }
            setLoading(false)
          })
      } else {
        setUser(null)
        setRole(null)
        setLoading(false)
      }
    })

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? '' })
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single()
        if (profile) {
          setRole(profile.role)
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setRole(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [setUser, setRole, setLoading])

  return <RouterProvider router={router} />
}
