import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ findUnique: vi.fn(), updateMany: vi.fn() }))
vi.mock('../config/prisma.js', () => ({ prisma: { user: mocks } }))
import bcrypt from 'bcryptjs'
import { hashRecoveryCode, issueRecoveryCode, recoverAccount } from '../services/account-recovery.service.js'
beforeEach(() => vi.resetAllMocks())
describe('recuperação de conta', () => {
  it('exige a senha atual para gerar código', async () => {
    mocks.findUnique.mockResolvedValue({ passwordHash: await bcrypt.hash('senha-correta', 4) })
    expect(await issueRecoveryCode('user', 'errada')).toBeNull()
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })
  it('gera segredo forte, guarda somente hash e recusa corrida com troca de senha', async () => {
    const passwordHash = await bcrypt.hash('senha-correta', 4)
    mocks.findUnique.mockResolvedValue({ passwordHash }); mocks.updateMany.mockResolvedValue({ count: 1 })
    const code = await issueRecoveryCode('user', 'senha-correta')
    expect(code).toMatch(/^[\w-]{43}$/)
    expect(mocks.updateMany).toHaveBeenCalledWith({ where: { id: 'user', passwordHash }, data: { recoveryCodeHash: hashRecoveryCode(code!) } })
    mocks.updateMany.mockResolvedValue({ count: 0 })
    expect(await issueRecoveryCode('user', 'senha-correta')).toBeNull()
  })
  it('não revela se o e-mail existe e não altera a senha com código inválido', async () => {
    mocks.findUnique.mockResolvedValue(null)
    expect(await recoverAccount('x@example.com', 'x'.repeat(43), 'nova-senha')).toBe(false)
    mocks.findUnique.mockResolvedValue({ id: 'user', recoveryCodeHash: hashRecoveryCode('outro') })
    expect(await recoverAccount('x@example.com', 'x'.repeat(43), 'nova-senha')).toBe(false)
    expect(mocks.updateMany).not.toHaveBeenCalled()
  })
  it('consome código atomicamente e guarda a nova senha em hash', async () => {
    const code = 'a'.repeat(43); const recoveryCodeHash = hashRecoveryCode(code)
    mocks.findUnique.mockResolvedValue({ id: 'user', recoveryCodeHash }); mocks.updateMany.mockResolvedValue({ count: 1 })
    expect(await recoverAccount('X@example.com', code, 'nova-senha')).toBe(true)
    const args = mocks.updateMany.mock.calls[0][0]
    expect(args.where).toEqual({ id: 'user', recoveryCodeHash })
    expect(args.data.recoveryCodeHash).toBeNull()
    expect(await bcrypt.compare('nova-senha', args.data.passwordHash)).toBe(true)
    mocks.updateMany.mockResolvedValue({ count: 0 })
    expect(await recoverAccount('x@example.com', code, 'outra-senha')).toBe(false)
  })
})
