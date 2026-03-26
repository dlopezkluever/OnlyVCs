import { SignupForm } from '@/components/auth/signup-form'

export function SignupPage() {
  return (
    <div className="flex flex-col items-center gap-6 py-16">
      <h1 className="text-2xl font-bold">Join OnlyVCs</h1>
      <p className="text-text-secondary">
        Are you a Founder or a VC? Choose wisely.
      </p>
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-6">
        <SignupForm />
      </div>
    </div>
  )
}
