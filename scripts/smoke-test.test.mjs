import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

async function runSmoke(handler) {
  const server = createServer(handler).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const child = spawn(process.execPath, [fileURLToPath(new URL('./smoke-test.mjs', import.meta.url)), `http://127.0.0.1:${server.address().port}`])
  let output = ''
  child.stdout.on('data', data => { output += data })
  child.stderr.on('data', data => { output += data })
  try { const [code] = await once(child, 'close'); return { code, output } }
  finally { await new Promise(resolve => server.close(resolve)) }
}

test('smoke rejeita fallback SPA retornando 200 para API e arquivos PWA', async () => {
  const result = await runSmoke((_req, res) => { res.setHeader('Content-Type', 'text/html'); res.end('<div id="root"></div>') })
  assert.equal(result.code, 1)
  assert.match(result.output, /FAIL API health/)
  assert.match(result.output, /FAIL Manifest/)
})

test('smoke aceita respostas com conteúdo e MIME corretos', async () => {
  const fixtures = {
    '/': ['text/html', '<div id="root"></div>'],
    '/api/health': ['application/json', JSON.stringify({ status: 'ok' })],
    '/api/ready': ['application/json', JSON.stringify({ status: 'ready', database: 'ok' })],
    '/manifest.webmanifest': ['application/manifest+json', JSON.stringify({ name: 'App', start_url: '/', icons: [{ src: '/icon.png' }] })],
    '/sw.js': ['application/javascript', "self.addEventListener('fetch',()=>{})"],
  }
  const result = await runSmoke((req, res) => { const [mime, body] = fixtures[req.url]; res.setHeader('Content-Type', mime); res.end(body) })
  assert.equal(result.code, 0, result.output)
})
