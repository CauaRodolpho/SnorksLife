import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'

for (const [name, url] of [['remote database', 'postgresql://example.invalid/snorkslife_audit'], ['ordinary local database', 'postgresql://127.0.0.1/real_data']]) {
  test(`load refuses ${name} before importing the app`, () => {
    const result = spawnSync(process.execPath, ['scripts/local-load.mjs'], { env: { ...process.env, INTEGRATION_DATABASE_URL: url }, encoding: 'utf8', windowsHide: true })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Carga permitida somente/)
  })
}
test('backup drill refuses a missing disposable container', () => {
  const result = spawnSync(process.execPath, ['scripts/backup-drill.mjs'], { env: { ...process.env, AUDIT_PG_CONTAINER: '' }, encoding: 'utf8', windowsHide: true })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /contêiner local descartável/)
})
