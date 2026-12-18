import { describe,it,expect } from 'vitest'
import { budgetSchema, recurringSchema, scheduledDate, monthRange } from '../validators/finance-planning.validators'
describe('finance planning',()=>{
 it('uses integer cents and valid month',()=>{expect(budgetSchema.safeParse({month:'2026-12',category:' Mercado ',limitCents:100}).success).toBe(true);expect(budgetSchema.safeParse({month:'2026-13',category:'x',limitCents:10.5}).success).toBe(false)})
 it('clamps days into the selected month',()=>{expect(scheduledDate('2026-02',31).toISOString()).toBe('2026-02-28T12:00:00.000Z');expect(scheduledDate('2028-02',31).getUTCDate()).toBe(29);expect(monthRange('2026-12').end.toISOString()).toBe('2027-01-01T00:00:00.000Z')})
 it('rejects invalid recurrence',()=>{expect(recurringSchema.safeParse({name:'Conta',category:'Casa',type:'expense',amountCents:100,day:32}).success).toBe(false)})
})
