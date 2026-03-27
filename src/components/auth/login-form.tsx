import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export function LoginForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrors({})
    setServerError('')

    const result = loginSchema.safeParse({ email, password })
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string
        fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    setIsLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: result.data.email,
      password: result.data.password,
    })

    if (error) {
      setIsLoading(false)
      if (error.message.includes('Invalid login credentials')) {
        setServerError('Invalid email or password. Double-check and try again.')
      } else if (error.message.includes('Email not confirmed')) {
        setServerError('Please confirm your email before logging in.')
      } else {
        setServerError(error.message)
      }
      return
    }

    // Auth state change listener in App will handle setting user/role.
    // Check if user has a profile to determine redirect.
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle()

        if (profile) {
          navigate('/dashboard')
        } else {
          navigate('/role-select')
        }
      } else {
        setIsLoading(false)
        setServerError('Login succeeded but session could not be verified. Try again.')
      }
    } catch {
      setIsLoading(false)
      setServerError('Something went wrong after login. Please try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm text-text-secondary">
          Email
        </label>
        <Input
          id="email"
          type="email"
          placeholder="founder@startup.io"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!errors.email}
          className="h-10"
        />
        {errors.email && (
          <p className="text-xs text-rose">{errors.email}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm text-text-secondary">
          Password
        </label>
        <Input
          id="password"
          type="password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!errors.password}
          className="h-10"
        />
        {errors.password && (
          <p className="text-xs text-rose">{errors.password}</p>
        )}
      </div>

      {serverError && (
        <div className="rounded-lg border border-rose/30 bg-rose/10 px-3 py-2 text-sm text-rose">
          {serverError}
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoading}
        className="mt-2 h-10 w-full rounded-full bg-gold text-background font-semibold hover:bg-gold-light"
      >
        {isLoading ? 'Logging in...' : 'Log In'}
      </Button>

      <p className="text-center text-sm text-text-muted">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="text-gold hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  )
}
