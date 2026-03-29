import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'

const signupSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export function SignupForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrors({})
    setServerError('')

    const result = signupSchema.safeParse({ email, password, confirmPassword })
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
    try {
      const { error } = await supabase.auth.signUp({
        email: result.data.email,
        password: result.data.password,
      })

      if (error) {
        if (error.message.includes('already registered')) {
          setServerError('An account with this email already exists. Try logging in.')
        } else if (error.message.includes('valid email')) {
          setServerError('Please enter a valid email address.')
        } else if (error.message.includes('weak password') || error.message.includes('at least')) {
          setServerError('Password is too weak. Use at least 6 characters.')
        } else {
          setServerError(error.message)
        }
        return
      }

      navigate('/role-select')
    } catch {
      setServerError('Could not reach the server. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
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
          placeholder="Min 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!errors.password}
          className="h-10"
        />
        {errors.password && (
          <p className="text-xs text-rose">{errors.password}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="confirmPassword" className="text-sm text-text-secondary">
          Confirm Password
        </label>
        <Input
          id="confirmPassword"
          type="password"
          placeholder="Re-enter password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          aria-invalid={!!errors.confirmPassword}
          className="h-10"
        />
        {errors.confirmPassword && (
          <p className="text-xs text-rose">{errors.confirmPassword}</p>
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
        {isLoading ? 'Creating account...' : 'Create Account'}
      </Button>

      <p className="text-center text-sm text-text-muted">
        Already have an account?{' '}
        <Link to="/login" className="text-gold hover:underline">
          Log in
        </Link>
      </p>
    </form>
  )
}
