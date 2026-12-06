import { useCallback, useEffect, useState } from 'react'
import { api, money, type Application, type Status } from '../api'
import { useAuth } from '../auth'
import { ApplicationDetail } from '../components/ApplicationDetail'
import { Layout } from '../components/Layout'
import { StatusBadge } from '../components/StatusBadge'

const FILTERS: { label: string; value: Status | 'ALL' }[] = [
  { label: 'Waiting', value: 'SUBMITTED' },
  { label: 'Under review', value: 'UNDER_REVIEW' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'All', value: 'ALL' },
]

export function OfficerPage() {
  const { session } = useAuth()
  const token = session?.token
  const [filter, setFilter] = useState<Status | 'ALL'>('SUBMITTED')
  const [applications, setApplications] = useState<Application[]>([])
  const [openId, setOpenId] = useState<number | null>(null)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const load = useCallback(async () => {
    const query = filter === 'ALL' ? '' : `?status=${filter}`
    setApplications(await api<Application[]>(`/api/applications${query}`, { token }))
  }, [filter, token])

  useEffect(() => {
    load()
  }, [load])

  const act = async (id: number, action: 'assign' | 'approve' | 'reject') => {
    setMessage(null)
    let body: unknown
    if (action === 'reject') {
      const reason = window.prompt('Reason for rejection')
      if (reason === null) return
      body = { reason }
    }
    try {
      await api(`/api/applications/${id}/${action}`, { method: 'POST', token, body })
      setMessage({ kind: 'ok', text: `Application #${id}: ${action} done.` })
      await load()
    } catch (err) {
      setMessage({ kind: 'error', text: err instanceof Error ? err.message : 'Something went wrong' })
    }
  }

  return (
    <Layout title="Review applications">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded px-3 py-1.5 text-sm ${filter === f.value ? 'bg-slate-900 text-white' : 'border bg-white text-slate-700'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {message && (
        <p className={`mt-4 text-sm ${message.kind === 'ok' ? 'text-emerald-700' : 'text-red-700'}`}>{message.text}</p>
      )}

      <div className="mt-4 overflow-hidden rounded-lg border bg-white">
        {applications.length === 0 && <p className="p-5 text-sm text-slate-500">Nothing here.</p>}
        {applications.map((app) => {
          const assigned = app.officerId !== null
          return (
            <div key={app.id} className="border-b last:border-b-0">
              <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="font-mono text-xs text-slate-400">#{app.id}</span>
                <span className="text-sm text-slate-600">{app.applicantEmail}</span>
                <span className="font-medium text-slate-900">{app.productName}</span>
                <span className="text-sm text-slate-600">
                  {money(app.amount)} / {app.tenureMonths} mo
                </span>
                <StatusBadge status={app.status} />
                <div className="ml-auto flex gap-2">
                  {app.status === 'SUBMITTED' && (
                    <button
                      onClick={() => act(app.id, 'assign')}
                      className="rounded bg-slate-900 px-3 py-1 text-sm text-white hover:bg-slate-700"
                    >
                      Take for review
                    </button>
                  )}
                  {app.status === 'UNDER_REVIEW' && assigned && (
                    <>
                      <button
                        onClick={() => act(app.id, 'approve')}
                        className="rounded bg-emerald-700 px-3 py-1 text-sm text-white hover:bg-emerald-800"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => act(app.id, 'reject')}
                        className="rounded bg-red-700 px-3 py-1 text-sm text-white hover:bg-red-800"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setOpenId(openId === app.id ? null : app.id)}
                    className="rounded border px-3 py-1 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    {openId === app.id ? 'Hide' : 'Details'}
                  </button>
                </div>
              </div>
              {openId === app.id && <ApplicationDetail application={app} />}
            </div>
          )
        })}
      </div>
    </Layout>
  )
}
