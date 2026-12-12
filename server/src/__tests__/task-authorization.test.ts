import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'
const mocks = vi.hoisted(() => ({ findFirst: vi.fn(), update: vi.fn(), delete: vi.fn() }))
vi.mock('../config/prisma.js', () => ({ prisma: { task: mocks } }))
import { deleteTask, updateTaskStatus } from '../controllers/task.controller.js'
beforeEach(() => vi.resetAllMocks())
describe('task ownership', () => {
  it.each([deleteTask, updateTaskStatus])('refuses a foreign ID before mutation', async handler => {
    mocks.findFirst.mockResolvedValue(null)
    const req = { userId: 'attacker', params: { id: 'victim-task' }, body: { status: 'completed' } } as unknown as Request
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    await handler(req, res as unknown as Response)
    expect(mocks.findFirst).toHaveBeenCalledWith({ where: { id: 'victim-task', userId: 'attacker' } })
    expect(res.status).toHaveBeenCalledWith(404)
    expect(mocks.update).not.toHaveBeenCalled()
    expect(mocks.delete).not.toHaveBeenCalled()
  })
})
