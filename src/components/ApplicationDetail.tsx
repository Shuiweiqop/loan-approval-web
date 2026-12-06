import { useEffect, useState } from 'react'
import { api, money, type Application, type HistoryEntry, type Installment } from '../api'
import { useAuth } from '../auth'

export function ApplicationDetail({ application }: { application: Application }) {
  const { session } = useAuth()
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [schedule, setSchedule] = useState<Installment[] | null>(null)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    api<HistoryEntry[]>(`/api/applications/${application.id}/history`, { token: session?.token })
      .then(setHistory)
      .catch(() => setHistory([]))
    if (application.status === 'APPROVED') {
      api<Installment[]>(`/api/applications/${application.id}/schedule`, { token: session?.token })
        .then(setSchedule)
        .catch(() => setSchedule(null))
    } else {
      setSchedule(null)
    }
  }, [application.id, application.status, session?.token])

  const rows = schedule && !showAll ? schedule.slice(0, 6) : schedule

  return (
    <div className="space-y-4 border-t bg-slate-50 px-4 py-4">
      {application.rejectionReason && (
        <p className="text-sm text-red-700">
          <span className="font-medium">Rejection reason:</span> {application.rejectionReason}
        </p>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-700">History</h3>
        <ol className="space-y-1 text-sm text-slate-600">
          {history.map((entry, index) => (
            <li key={index}>
              <span className="font-mono text-xs text-slate-400">{new Date(entry.createdAt).toLocaleString()}</span>{' '}
              {entry.fromStatus ? `${entry.fromStatus} → ${entry.toStatus}` : `Created as ${entry.toStatus}`} by {entry.actorEmail}
              {entry.note && <span className="italic"> ("{entry.note}")</span>}
            </li>
          ))}
        </ol>
      </div>

      {schedule && rows && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">
            Repayment schedule ({schedule.length} months, {money(schedule[0].payment)} per month)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-1 text-left">#</th>
                  <th className="text-left">Due date</th>
                  <th>Payment</th>
                  <th>Principal</th>
                  <th>Interest</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {rows.map((row) => (
                  <tr key={row.number} className="border-t">
                    <td className="py-1 text-left">{row.number}</td>
                    <td className="text-left">{row.dueDate}</td>
                    <td>{money(row.payment)}</td>
                    <td>{money(row.principal)}</td>
                    <td>{money(row.interest)}</td>
                    <td>{money(row.remainingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {schedule.length > 6 && (
            <button className="mt-2 text-sm text-blue-700 hover:underline" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show first 6 months' : `Show all ${schedule.length} months`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
