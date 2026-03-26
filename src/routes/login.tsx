import { LoginForm } from '@/components/auth/login-form'

export function LoginPage() {
  return (
    <div className="flex flex-col items-center gap-6 py-16">
      <h1 className="text-2xl font-bold">Welcome Back</h1>
      <p className="text-text-secondary">Log in to continue your hustle.</p>
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-6">
        <LoginForm />
      </div>
    </div>
  )
}
