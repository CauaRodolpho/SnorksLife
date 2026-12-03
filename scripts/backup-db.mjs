import { spawn } from 'node:child_process'
import { mkdir, open, stat, unlink } from 'node:fs/promises'
import { resolve, join } from 'node:path'

const mode = process.argv[2]
if (!['backup', 'restore-test'].includes(mode)) throw new Error('Uso: node scripts/backup-db.mjs backup | restore-test arquivo.dump')
const raw = process.env.BACKUP_DATABASE_URL
if (!raw) throw new Error('Configure BACKUP_DATABASE_URL no ambiente; nunca passe credenciais pela linha de comando.')
const target = new URL(raw)
if (!['postgres:', 'postgresql:'].includes(target.protocol)) throw new Error('A conexão precisa ser PostgreSQL.')
if (target.hostname.includes('-pooler.')) throw new Error('Use a conexão direta do banco para backup e restauração.')
if (mode === 'restore-test' && (!['localhost', '127.0.0.1'].includes(target.hostname) || !target.pathname.endsWith('_restore_test'))) throw new Error('Restauração permitida somente em banco local terminado em _restore_test. Produção é recusada.')
const env = { ...process.env, PGHOST: target.hostname, PGPORT: target.port || '5432', PGUSER: decodeURIComponent(target.username), PGPASSWORD: decodeURIComponent(target.password), PGDATABASE: decodeURIComponent(target.pathname.slice(1)), PGSSLMODE: target.searchParams.get('sslmode') || 'prefer' }
function run(program, args, fd) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(process.env.PG_BIN ? join(process.env.PG_BIN, program) : program, args, { env, stdio: ['ignore', fd ?? 'ignore', 'pipe'], windowsHide: true })
    // Provider errors can contain connection details: do not echo stderr.
    child.stderr.resume()
    child.on('error', () => reject(new Error('Ferramenta PostgreSQL indisponível. Instale os utilitários oficiais ou configure PG_BIN.')))
    child.on('close', code => code === 0 ? resolveRun() : reject(new Error(`${program} falhou (código ${code}). Verifique conexão e permissões; não compartilhe credenciais.`)))
  })
}
if (mode === 'backup') {
  const dir = resolve(process.env.BACKUP_DIR || 'backups')
  await mkdir(dir, { recursive: true, mode: 0o700 })
  const file = join(dir, `lifetracker-${new Date().toISOString().replace(/[:.]/g, '-')}.dump`)
  const handle = await open(file, 'wx', 0o600)
  try { await run('pg_dump', ['--format=custom', '--no-owner', '--no-privileges'], handle.fd); await handle.close(); if (!(await stat(file)).size) throw new Error('Backup vazio.'); console.log(`Backup criado: ${file}`) }
  catch(error) { await handle.close().catch(() => {}); await unlink(file).catch(() => {}); throw error }
} else {
  const file = resolve(process.argv[3] || '')
  if (!(await stat(file)).isFile()) throw new Error('Informe um dump válido.')
  await run('pg_restore', ['--exit-on-error', '--no-owner', '--no-privileges', '--dbname', env.PGDATABASE, file])
  console.log('Restauração de teste concluída. Confira contagens e registros antes de considerar o backup aprovado.')
}
