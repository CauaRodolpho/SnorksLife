export type TransactionType = 'income' | 'expense'

export interface FinancialTransaction {
  id: string
  type: TransactionType
  amount: number
  description: string
  category: string | null
  occurredAt: string
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface TransactionInput {
  type: TransactionType
  amount: number
  description: string
  category?: string
  occurredAt: string
  notes?: string
}

export interface FinanceSummary {
  balance: number
  totalIncome: number
  totalExpense: number
  transactionCount: number
  monthly: Array<{ month: string; income: number; expense: number }>
}
