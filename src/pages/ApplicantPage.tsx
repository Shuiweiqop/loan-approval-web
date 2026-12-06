import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api, ApiError, money, type Application, type Product } from '../api'
import { useAuth } from '../auth'
import { ApplicationDetail } from '../components/ApplicationDetail'
import { Layout } from '../components/Layout'
import { StatusBadge } from '../components/StatusBadge'

export function ApplicantPage() {
  const { session } = useAuth()
  const token = session?.token
  const [products, setProducts] = useState<Product[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [productId, setProductId] = useState<number | ''>('')
  const [amount, setAmount] = useState('')
  const [tenure, setTenure] = useState('')
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [openId, setOpenId] = useState<number | null>(null)

  const load = useCallback(async () => {
    setApplications(await api<Application[]>('/api/applications', { token }))
  }, [token])

  useEffect(() => {
    api<Product[]>('/api/products', { token }).then((list) => {
      setProducts(list)
      if (list.length > 0) setProductId(list[0].id)
    })
    load()
  }, [token, load])

  const product = products.find((p) => p.id === productId)

  const create = async (event: FormEvent) => {
    event.preventDefault()
    setMessage(null)
    try {
      await api('/api/applications', {
        method: 'POST',
        token,
        body: { productId, amount: Number(amount), tenureMonths: Number(tenure) },
      })
      setAmount('')
      setTenure('')
      setMessage({ kind: 'ok', text: 'Draft created. Submit it when you are ready.' })
      await load()
    } catch (err) {
      setMessage({ kind: 'error', text: describe(err) })
    }
  }

  const submit = async (id: number) => {
    setMessage(null)
    try {
      const result = await api<{ message: string }>(`/api/applications/${id}/submit`, { method: 'POST', token })
      setMessage({ kind: 'ok', text: result.message })
      await load()
    } catch (err) {
      setMessage({ kind: 'error', text: describe(err) })
    }
  }

  return (
    <Layout title="My loan applications">
      <form onSubmit={create} className="rounded-lg border bg-white p-5">
        <h2 className="font-semibold text-slate-900">New application</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="text-sm">
            <span className="text-slate-600">Product</span>
            <select
              className="mt-1 w-full rounded border px-2 py-2"
              value={productId}
              onChange={(e) => setProductId(Number(e.target.value))}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.annualInterestRate}% p.a.)
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="text-slate-600">Amount (RM)</span>
            <input
              className="mt-1 w-full rounded border px-2 py-2"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </label>
          <label className="text-sm">
            <span className="text-slate-600">Tenure (months)</span>
            <input
              className="mt-1 w-full rounded border px-2 py-2"
              type="number"
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              required
            />
          </label>
        </div>
        {product && (
          <p className="mt-2 text-xs text-slate-500">
            {money(product.minAmount)} to {money(product.maxAmount)}, {product.minTenureMonths} to{' '}
            {product.maxTenureMonths} months
          </p>
        )}
        <button className="mt-3 rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">
          Save as draft
        </button>
      </form>

      {message && (
        <p className={`mt-4 text-sm ${message.kind === 'ok' ? 'text-emerald-700' : 'text-red-700'}`}>{message.text}</p>
      )}

      <div className="mt-6 overflow-hidden rounded-lg border bg-white">
        {applications.length === 0 && <p className="p-5 text-sm text-slate-500">No applications yet.</p>}
        {applications.map((app) => (
          <div key={app.id} className="border-b last:border-b-0">
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="font-mono text-xs text-slate-400">#{app.id}</span>
              <span className="font-medium text-slate-900">{app.productName}</span>
              <span className="text-sm text-slate-600">
                {money(app.amount)} over {app.tenureMonths} months
              </span>
              <StatusBadge status={app.status} />
              <div className="ml-auto flex gap-2">
                {app.status === 'DRAFT' && (
                  <button
                    onClick={() => submit(app.id)}
                    className="rounded bg-slate-900 px-3 py-1 text-sm text-white hover:bg-slate-700"
                  >
                    Submit
                  </button>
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
        ))}
      </div>
    </Layout>
  )
}

function describe(err: unknown) {
  if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
    return Object.entries(err.fields).map(([field, message]) => `${field}: ${message}`).join(', ')
  }
  return err instanceof Error ? err.message : 'Something went wrong'
}
