import { recordActivity } from '../intelligence/rules/service.js'
import { normalizeQuestion } from '../intelligence/context/safe-query.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { transactionIdSchema, transactionInputSchema } from '../validators/finance.validators.js'

function serializeTransaction(transaction: {
  id: string
  type: string
  amountCents: number
  description: string
  category: string | null
  occurredAt: Date
  notes: string | null
  createdAt: Date
  updatedAt: Date
}) {
  return {
    ...transaction,
    amount: transaction.amountCents / 100,
    amountCents: undefined,
  }
}

export async function listTransactions(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const type = req.query.type === 'income' || req.query.type === 'expense' ? req.query.type : undefined

  const transactions = await prisma.financialTransaction.findMany({
    where: { userId, ...(type ? { type } : {}) },
    orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }],
  })

  return res.json({ transactions: transactions.map(serializeTransaction) })
}

export async function createTransaction(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = transactionInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const input = parsed.data
  const transaction = await prisma.$transaction(async tx=>{
  const created=await tx.financialTransaction.create({
    data: {
      userId,
      type: input.type,
      amountCents: Math.round(input.amount * 100),
      description: input.description,
      category: input.category || null,
      occurredAt: input.occurredAt,
      notes: input.notes || null,
    },
  })

  if(created.type==='income'&&[created.category,created.description].some(v=>v&&normalizeQuestion(v)==='salario')){
    await recordActivity(tx,userId,'salary:'+created.id,{salary:1},created.amountCents)
  }
  return created
  })
  return res.status(201).json({ transaction: serializeTransaction(transaction) })
}

export async function updateTransaction(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const params = transactionIdSchema.safeParse(req.params)
  const parsed = transactionInputSchema.safeParse(req.body)
  if (!params.success || !parsed.success) return res.status(400).json({ message: parsed.success ? 'Movimentação inválida.' : parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const existing = await prisma.financialTransaction.findFirst({ where: { id: params.data.id, userId } })
  if (!existing) return res.status(404).json({ message: 'Movimentação não encontrada.' })

  const input = parsed.data
  const transaction = await prisma.financialTransaction.update({
    where: { id: existing.id },
    data: {
      type: input.type,
      amountCents: Math.round(input.amount * 100),
      description: input.description,
      category: input.category || null,
      occurredAt: input.occurredAt,
      notes: input.notes || null,
    },
  })

  return res.json({ transaction: serializeTransaction(transaction) })
}

export async function deleteTransaction(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const params = transactionIdSchema.safeParse(req.params)
  if (!params.success) return res.status(400).json({ message: 'Movimentação inválida.' })

  const existing = await prisma.financialTransaction.findFirst({ where: { id: params.data.id, userId } })
  if (!existing) return res.status(404).json({ message: 'Movimentação não encontrada.' })

  await prisma.financialTransaction.delete({ where: { id: existing.id } })
  return res.status(204).send()
}

export async function getFinanceSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const transactions = await prisma.financialTransaction.findMany({
    where: { userId },
    select: { type: true, amountCents: true, occurredAt: true },
    orderBy: { occurredAt: 'asc' },
  })

  let incomeCents = 0
  let expenseCents = 0
  const monthly = new Map<string, { incomeCents: number; expenseCents: number }>()

  for (const transaction of transactions) {
    if (transaction.type === 'income') incomeCents += transaction.amountCents
    else expenseCents += transaction.amountCents

    const key = `${transaction.occurredAt.getFullYear()}-${String(transaction.occurredAt.getMonth() + 1).padStart(2, '0')}`
    const item = monthly.get(key) ?? { incomeCents: 0, expenseCents: 0 }
    if (transaction.type === 'income') item.incomeCents += transaction.amountCents
    else item.expenseCents += transaction.amountCents
    monthly.set(key, item)
  }

  const monthKeys: string[] = []
  const today = new Date()
  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - index, 1)
    monthKeys.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
  }

  return res.json({
    balance: (incomeCents - expenseCents) / 100,
    totalIncome: incomeCents / 100,
    totalExpense: expenseCents / 100,
    transactionCount: transactions.length,
    monthly: monthKeys.map((month) => {
      const value = monthly.get(month) ?? { incomeCents: 0, expenseCents: 0 }
      return { month, income: value.incomeCents / 100, expense: value.expenseCents / 100 }
    }),
  })
}
