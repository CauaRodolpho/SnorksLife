import { readFile, writeFile } from 'node:fs/promises'

const raw = process.env.API_ORIGIN
if (!raw) throw new Error('Defina API_ORIGIN com a origem HTTPS real da API já hospedada.')
const origin = new URL(raw)
if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) {
  throw new Error('API_ORIGIN deve ser somente a origem HTTPS, sem credenciais, caminho ou query.')
}
const path = new URL('../vercel.json', import.meta.url)
const config = JSON.parse(await readFile(path, 'utf8'))
config.rewrites = [
  { source: '/api/:path*', destination: `${origin.origin}/api/:path*` },
  { source: '/((?!api(?:/|$)).*)', destination: '/index.html' },
]
await writeFile(path, JSON.stringify(config, null, 2) + '\n')
console.log('Proxy da API configurado em vercel.json. Nenhum deploy foi executado.')
