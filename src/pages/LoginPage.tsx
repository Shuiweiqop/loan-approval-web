import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api, ApiError, type Role } from '../api'
import { useAuth } from '../auth'

const DEMO_ACCOUNTS = [
  { label: 'Applicant', email: 'demo@loan-demo.com', password: 'demo12345' },
  { label: 'Loan officer', email: 'officer@loan-demo.com', password: 'officer123' },
]

export function LoginPage() {
  const { session, signIn } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (session) return <Navigate to={session.role === 'OFFICER' ? '/officer' : '/applicant'} replace />

  const logIn = async (loginEmail: string, loginPassword: string) => {
    const result = await api<{ token: string; role: Role }>('/api/auth/login', {
      method: 'POST',
      body: { email: loginEmail, password: loginPassword },
    })
    signIn({ token: result.token, role: result.role, email: loginEmail })
    navigate(result.role === 'OFFICER' ? '/officer' : '/applicant')
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (mode === 'register') {
        await api('/api/auth/register', { method: 'POST', body: { email, password } })
      }
      await logIn(email, password)
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
        setError(Object.entries(err.fields).map(([field, message]) => `${field}: ${message}`).join(', '))
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm px-4">
      <h1 className="text-2xl font-semibold text-slate-900">Loan Approval Demo</h1>
      <p className="mt-1 text-sm text-slate-600">
        Apply for a loan as an applicant, then review it as a loan officer.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-3 rounded-lg border bg-white p-5">
        <div className="flex gap-2 text-sm">
          {(['login', 'register'] as const).map((value) => (
            <button
              type="button"
              key={value}
              onClick={() => setMode(value)}
              className={`flex-1 rounded py-1.5 ${mode === value ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              {value === 'login' ? 'Log in' : 'Register'}
            </button>
          ))}
        </div>
        <input
          className="w-full rounded border px-3 py-2 text-sm"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full rounded border px-3 py-2 text-sm"
          type="password"
          placeholder={mode === 'register' ? 'Password (at least 8 characters)' : 'Password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button
          disabled={loading}
          className="w-full rounded bg-blue-700 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
        </button>
      </form>

      <div className="mt-6 rounded-lg border bg-white p-5 text-sm">
        <p className="font-medium text-slate-700">Demo accounts</p>
        <div className="mt-2 space-y-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              disabled={loading}
              onClick={async () => {
                setError(null)
                setLoading(true)
                try {
                  await logIn(account.email, account.password)
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Login failed')
                } finally {
                  setLoading(false)
                }
              }}
              className="flex w-full justify-between rounded border px-3 py-2 text-left hover:bg-slate-50 disabled:opacity-50"
            >
              <span>{account.label}</span>
              <span className="font-mono text-xs text-slate-500">{account.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
