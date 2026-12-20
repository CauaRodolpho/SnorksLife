import { describe, expect, it } from 'vitest'
import { RequestBudget } from '../intelligence/providers/request-budget.js'
describe('Gemini request budget', () => {
  it('rejects excess calls per minute and rolling day, then recovers', () => {
    const budget = new RequestBudget(2, 3)
    expect(budget.acquire(0)).toBe(true)
    expect(budget.acquire(1)).toBe(true)
    expect(budget.acquire(2)).toBe(false)
    expect(budget.acquire(60_001)).toBe(true)
    expect(budget.acquire(120_000)).toBe(false)
    expect(budget.acquire(86_400_001)).toBe(true)
  })
  it('disables external calls when either limit is zero', () => {
    expect(new RequestBudget(0, 100).acquire()).toBe(false)
    expect(new RequestBudget(5, 0).acquire()).toBe(false)
  })
})
