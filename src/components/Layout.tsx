import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

export function Layout({ title, children }: { title: string; children: ReactNode }) {
  const { session, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Loan Approval Demo</p>
            <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
          </div>
          {session && (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-600">
                {session.email} ({session.role.toLowerCase()})
              </span>
              <button
                className="rounded border px-3 py-1 text-slate-700 hover:bg-slate-100"
                onClick={() => {
                  signOut()
                  navigate('/login')
                }}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  )
}
