import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean)
let failed = false
for (const file of new Set(files)) {
  if (!/\.(?:[cm]?[jt]sx?|json|ya?ml|sh|md|example)$/.test(file) && !/(?:^|\/)\.env(?:\.|$)/.test(file)) continue
  const text = await readFile(new URL(file, new URL('../', import.meta.url)), 'utf8')
  if (/AIza[A-Za-z0-9_-]{30,}|sk-(?:proj-)?[A-Za-z0-9_-]{30,}/.test(text)) {
    console.error(`Possível chave privada: ${file} (valor omitido)`)
    failed = true
  }
  for (const match of text.matchAll(/JWT_SECRET\s*=\s*["']?([^\s"']+)/g)) {
    if (match[1].length >= 32 && !/troque|exemplo|example|placeholder|\.\.\.|\$\{/.test(match[1])) {
      console.error(`Possível segredo JWT: ${file} (valor omitido)`)
      failed = true
    }
  }
}
if (failed) process.exit(1)
console.log(`Security check OK (${files.length} arquivos candidatos; valores privados nunca são impressos).`)
