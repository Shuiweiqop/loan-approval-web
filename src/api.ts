export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8081'

export type Role = 'APPLICANT' | 'OFFICER'
export type Status = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'

export interface Product {
  id: number
  name: string
  description: string
  annualInterestRate: number
  minAmount: number
  maxAmount: number
  minTenureMonths: number
  maxTenureMonths: number
}

export interface Application {
  id: number
  productId: number
  productName: string
  applicantEmail: string
  amount: number
  tenureMonths: number
  status: Status
  officerId: number | null
  rejectionReason: string | null
  createdAt: string | null
  submittedAt: string | null
}

export interface Installment {
  number: number
  dueDate: string
  payment: number
  principal: number
  interest: number
  remainingBalance: number
}

export interface HistoryEntry {
  fromStatus: Status | null
  toStatus: Status
  actorEmail: string
  actorRole: Role
  note: string | null
  createdAt: string
}

export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (options.token) headers['Authorization'] = `Bearer ${options.token}`

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  const text = await response.text()
  const data = text ? JSON.parse(text) : null

  if (!response.ok) {
    if (response.status === 401 && !data) throw new ApiError(401, 'Your session has expired. Please log in again.')
    if (response.status === 403 && !data) throw new ApiError(403, 'You do not have permission to do this.')
    const message = data?.message ?? 'Please check the highlighted fields.'
    const fields = data && !data.message ? data : {}
    throw new ApiError(response.status, message, fields)
  }
  return data as T
}

export const money = (value: number) =>
  'RM ' + Number(value).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
