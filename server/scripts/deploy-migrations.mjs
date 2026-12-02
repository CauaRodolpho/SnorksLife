import { createRequire } from 'node:module'
import { spawnSync } from 'node:child_process'

const require = createRequire(import.meta.url)
const cli = require.resolve('prisma/build/index.js')
const run = command => spawnSync(process.execPath, [cli, 'migrate', command], { stdio: 'inherit', cwd: new URL('../', import.meta.url) })
// Status is read-only and avoids taking a session lock on every app restart.
const status = run('status')
if (status.error) throw status.error
if (status.status === 0) process.exit(0)
const deploy = run('deploy')
if (deploy.error) throw deploy.error
process.exit(deploy.status ?? 1)

