import { Router } from 'express'
import { createTransaction, deleteTransaction, getFinanceSummary, listTransactions, updateTransaction } from '../controllers/finance.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const financeRoutes = Router()

financeRoutes.use(requireAuth)
financeRoutes.get('/summary', getFinanceSummary)
financeRoutes.get('/transactions', listTransactions)
financeRoutes.post('/transactions', createTransaction)
financeRoutes.put('/transactions/:id', updateTransaction)
financeRoutes.delete('/transactions/:id', deleteTransaction)
