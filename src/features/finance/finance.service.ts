import { http } from '@/services/http'
import type { FinanceSummary, FinancialTransaction, TransactionInput } from './finance.types'

export async function listTransactions(type?: 'income' | 'expense') {
  const suffix = type ? `?type=${type}` : ''
  return http<{ transactions: FinancialTransaction[] }>(`/finance/transactions${suffix}`)
}

export function getFinanceSummary() {
  return http<FinanceSummary>('/finance/summary')
}

export function createTransaction(input: TransactionInput) {
  return http<{ transaction: FinancialTransaction }>('/finance/transactions', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateTransaction(id: string, input: TransactionInput) {
  return http<{ transaction: FinancialTransaction }>(`/finance/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deleteTransaction(id: string) {
  return http<void>(`/finance/transactions/${id}`, { method: 'DELETE' })
}
