import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { writeFile, mkdir } from 'node:fs/promises'
import { cpus, platform, arch } from 'node:os'

const raw = process.env.INTEGRATION_DATABASE_URL
const target = raw ? new URL(raw) : null
if (!target || !['127.0.0.1', 'localhost'].includes(target.hostname) || !target.pathname.endsWith('_audit')) throw new Error('Carga permitida somente em PostgreSQL local descartável _audit.')
Object.assign(process.env, { DATABASE_URL: raw, DIRECT_URL: raw, NODE_ENV: 'test', CLIENT_URL: 'http://localhost:5173', JWT_SECRET: randomBytes(48).toString('hex'), GEMINI_API_KEY: '', VAPID_PUBLIC_KEY: '', VAPID_PRIVATE_KEY: '' })
const { app } = await import('../server/dist/app.js')
const { prisma } = await import('../server/dist/config/prisma.js')
const { signSession, passwordSessionVersion } = await import('../server/dist/utils/jwt.js')
const server = app.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}/api`
let userId
const results = []
try {
  // Load fixtures are preverified synthetic accounts; registration is tested separately.
  const user = await prisma.user.create({ data: { name: 'Carga sintética', email: `load-${randomUUID()}@example.invalid`, passwordHash: randomBytes(48).toString('hex'), emailVerifiedAt: new Date(), settings: { create: {} } } })
  userId = user.id
  const cookie = `lifetracker_session=${signSession({ sub: user.id, email: user.email, version: passwordSessionVersion(user.passwordHash) })}`
  const now = new Date()
  await prisma.task.createMany({ data: Array.from({ length: 100 }, (_, i) => ({ userId, title: `Tarefa sintética ${i}`, priority: 'medium', status: i % 2 ? 'pending' : 'completed', completedAt: i % 2 ? null : now })) })
  await prisma.financialTransaction.createMany({ data: Array.from({ length: 100 }, (_, i) => ({ userId, description: `Transação sintética ${i}`, type: i % 2 ? 'expense' : 'income', amountCents: 1000, occurredAt: now })) })
  await prisma.habit.createMany({ data: Array.from({ length: 20 }, (_, i) => ({ userId, name: `Hábito sintético ${i}`, frequency: 'daily', targetPerWeek: 7 })) })
  for (const concurrency of [1, 4, 8]) {
    const samples = []; let next = 0; let failures = 0
    const started = performance.now()
    await Promise.all(Array.from({ length: concurrency }, async () => {
      while (next < 40) {
        const index = next++; const before = performance.now()
        try {
          const r = await fetch(`${base}${['/tasks', '/dashboard', '/analytics'][index % 3]}`, { headers: { Cookie: cookie }, signal: AbortSignal.timeout(15000) })
          if (r.status !== 200) failures++
          await r.arrayBuffer()
        } catch { failures++ }
        samples.push(performance.now() - before)
      }
    }))
    const elapsed = performance.now() - started
    samples.sort((a, b) => a - b)
    const percentile = p => Math.round(samples[Math.ceil(samples.length * p) - 1] * 100) / 100
    const row = { concurrency, requests: samples.length, failures, p50Ms: percentile(0.5), p95Ms: percentile(0.95), elapsedMs: Math.round(elapsed), requestsPerSecond: Math.round(samples.length / elapsed * 1000 * 100) / 100 }
    results.push(row); console.log(JSON.stringify(row))
  }
  const report = { generatedAt: new Date().toISOString(), scope: 'localhost HTTP → Express → Prisma → PostgreSQL; synthetic single tenant; warm process; no TLS or external providers', environment: { node: process.version, platform: platform(), arch: arch(), logicalCpus: cpus().length }, dataset: { accounts: 1, tasks: 100, transactions: 100, habits: 20 }, results, limitations: ['120 read requests only; not a saturation test', 'Does not estimate production capacity, users or availability', 'Memory rate limits remain enabled', 'No concurrent writes or real network latency'] }
  await mkdir('docs/evidence', { recursive: true })
  await writeFile('docs/evidence/local-load.json', JSON.stringify(report, null, 2) + '\n')
  assert(results.every(row => row.failures === 0), 'Falhas na carga; confira o relatório agregado.')
} finally {
  if (userId) await prisma.user.deleteMany({ where: { id: userId } })
  await new Promise(resolve => server.close(resolve)); await prisma.$disconnect()
}
