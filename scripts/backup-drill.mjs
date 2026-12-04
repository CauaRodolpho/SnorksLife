import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'

// A disposable fixture proves pg_dump/pg_restore without copying production data.
const container = process.env.AUDIT_PG_CONTAINER
if (!container || !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(container)) throw new Error('Defina AUDIT_PG_CONTAINER com o contêiner local descartável.')
function docker(args, capture = false) {
  return new Promise((resolve, reject) => {
    const child = spawn('docker', args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''; child.stdout.on('data', data => { if (capture) out += data }); child.stderr.resume()
    child.on('error', () => reject(new Error('Docker indisponível.')))
    child.on('close', code => code === 0 ? resolve(out.trim()) : reject(new Error('Comando do ensaio falhou; nenhum destino remoto é permitido.')))
  })
}
const label = await docker(['inspect', '--format', '{{index .Config.Labels "snorkslife.purpose"}}', container], true)
const legacyLabel = label === 'backup-drill' ? '' : await docker(['inspect', '--format', '{{index .Config.Labels "lifetracker.purpose"}}', container], true)
if (label !== 'backup-drill' && legacyLabel !== 'readiness-audit') throw new Error('O contêiner precisa ter label de ensaio. Produção recusada.')
const suffix = randomUUID().replaceAll('-', '')
const source = `drill_${suffix}_audit`, dest = `drill_${suffix}_restore_test`, file = `/tmp/${suffix}.dump`
const user = process.env.AUDIT_PG_USER || 'audit'
if (!/^[a-zA-Z0-9_]+$/.test(user)) throw new Error('Usuário local inválido.')
const exec = args => docker(['exec', container, ...args])
try {
  await exec(['createdb', '-U', user, source]); await exec(['createdb', '-U', user, dest])
  await exec(['psql', '-U', user, '-d', source, '-v', 'ON_ERROR_STOP=1', '-c', "CREATE TABLE sentinel(id integer PRIMARY KEY, value text NOT NULL); INSERT INTO sentinel VALUES (1, 'synthetic-only');"])
  await exec(['pg_dump', '-U', user, '-d', source, '-Fc', '--no-owner', '--no-privileges', '-f', file])
  await exec(['pg_restore', '-U', user, '-d', dest, '--exit-on-error', '--no-owner', '--no-privileges', file])
  const value = await docker(['exec', container, 'psql', '-U', user, '-d', dest, '-Atc', 'SELECT value FROM sentinel WHERE id = 1'], true)
  if (value !== 'synthetic-only') throw new Error('Conteúdo restaurado divergiu.')
  console.log('OK backup drill: dump customizado, restauração e sentinela conferidos em duas bases sintéticas locais.')
} finally {
  await exec(['dropdb', '-U', user, '--if-exists', dest]).catch(() => {})
  await exec(['dropdb', '-U', user, '--if-exists', source]).catch(() => {})
  await exec(['rm', '-f', file]).catch(() => {})
}
