import assert from 'node:assert/strict'
import { randomUUID, randomBytes } from 'node:crypto'
import { once } from 'node:events'

const database = process.env.INTEGRATION_DATABASE_URL
if (!database) throw new Error('Defina INTEGRATION_DATABASE_URL para um PostgreSQL descartável local com nome terminado em _audit ou _test.')
const target = new URL(database)
if (!['localhost', '127.0.0.1'].includes(target.hostname) || !/\/(?:[a-z0-9_]+_audit|[a-z0-9_]+_test)$/.test(target.pathname)) {
  throw new Error('Integração permitida somente em banco descartável local _audit ou _test.')
}
Object.assign(process.env, {
  DATABASE_URL: database, NODE_ENV: 'test', CLIENT_URL: 'http://localhost:5173',
  JWT_SECRET: randomBytes(48).toString('hex'), GEMINI_API_KEY: '', VAPID_PUBLIC_KEY: '', VAPID_PRIVATE_KEY: '',
  RESEND_API_KEY: 'integration-test-placeholder', AUTH_EMAIL_FROM: 'test@example.invalid',
})
// Simulate only mail delivery; all app HTTP and persistence remain real/local.
const upstreamFetch = globalThis.fetch
const verificationTokens = new Map()
globalThis.fetch = async (input, options) => {
  if (String(input) === 'https://api.resend.com/emails') {
    const body = JSON.parse(options.body)
    const link = body.text.match(/https?:\/\/[^\s]+/)?.[0]
    if (link) verificationTokens.set(body.to[0], new URLSearchParams(new URL(link).hash.slice(1)).get('token'))
    return Response.json({ id: 'synthetic-mail' })
  }
  if (String(input).startsWith('https://raw.githubusercontent.com/Insper/cd19/')) {
    return new Response('*** START OF THE PROJECT GUTENBERG EBOOK TEST ***\n'+ 'Texto sintético. '.repeat(200)+'\n*** END OF THE PROJECT GUTENBERG EBOOK TEST ***',{headers:{'content-type':'text/plain'}})
  }
  if (String(input).startsWith('https://gutendex.com/books')) {
    const item={id:12345,title:'Obra sintética',authors:[{name:'Autor sintético'}],languages:['pt'],copyright:false}
    return Response.json(new URL(String(input)).pathname==='/books/'?{count:2,next:null,results:[item,{...item,id:12346,copyright:true}]}:item)
  }
  return upstreamFetch(input, options)
}
const { app } = await import('../server/dist/app.js')
const { prisma } = await import('../server/dist/config/prisma.js')
const { emailLoginHash, verifyEmailLogin } = await import('../server/dist/services/email-login.service.js')
const { executeProposal } = await import('../server/dist/services/assistant-actions.service.js')
const { executeAutomationProposal } = await import('../server/dist/services/assistant-automation.service.js')
const { processDueAutomations } = await import('../server/dist/services/automation.service.js')
const server = app.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}/api`
const users = []
let checks = 0
async function check(name, action) { await action(); checks++; console.log(`OK ${name}`) }
async function request(path, { cookie, method = 'GET', body, origin = 'http://localhost:5173' } = {}) {
  const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', Origin: origin, ...(cookie ? { Cookie: cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(15_000) })
  const text = await response.text()
  return { status: response.status, data: text && response.headers.get('content-type')?.includes('application/json') ? JSON.parse(text) : text, cookie: response.headers.get('set-cookie')?.split(';')[0], headers: response.headers }
}
const password = 'Audit-only-password-2026!'
try {
  await check('health e readiness', async () => {
    assert.equal((await request('/health')).data.status, 'ok')
    assert.equal((await request('/ready')).data.database, 'ok')
  })
  await check('rota privada sem sessão', async () => assert.equal((await request('/tasks')).status, 401))
  const accounts = []
  for (let i = 0; i < 2; i++) {
    const email = `audit-${randomUUID()}@example.invalid`
    const registered = await request('/auth/register', { method: 'POST', body: { name: 'Auditoria', email, password } })
    assert.equal(registered.status, 202)
    assert.equal(registered.cookie, undefined)
    const pending = await prisma.user.findUnique({ where: { email } })
    users.push(pending.id)
    assert.equal(pending.emailVerifiedAt, null)
    const token = verificationTokens.get(email)
    assert.ok(token)
    const confirmed = await request('/auth/verify-email', { method: 'POST', body: { token } })
    assert.equal(confirmed.status, 200)
    assert.match(confirmed.headers.get('set-cookie'), /HttpOnly/i)
    assert.equal('passwordHash' in confirmed.data.user, false)
    accounts.push({ email, cookie: confirmed.cookie, id: confirmed.data.user.id })
  }
  const [a, b] = accounts
  await check('fichas e peso: persistência, edição, isolamento e exportação',async()=>{
    const opts={cookie:a.cookie},other={cookie:b.cookie}
    assert.equal((await request('/fitness-plans')).status,401)
    assert.deepEqual((await request('/fitness-plans',opts)).data,{plans:[],weights:[]})
    const payload={name:'Ficha sintética',weekday:1,exercises:['Supino']}
    const plan=await request('/fitness-plans/plans',{...opts,method:'POST',body:payload})
    assert.equal(plan.status,201)
    assert.equal((await request('/fitness-plans/plans/'+plan.data.id,{...other,method:'PUT',body:payload})).status,404)
    assert.equal((await request('/fitness-plans/plans/'+plan.data.id,{...opts,method:'PUT',body:{...payload,weekday:2}})).status,204)
    const details=payload.exercises.map(name=>({name,sets:3,reps:10,weightKg:null,restSeconds:90}))
    assert.equal((await request('/fitness-plans/plans/'+plan.data.id,{...opts,method:'PUT',body:{...payload,weekday:2,details}})).status,204)
    assert.equal((await request('/fitness-plans',opts)).data.plans[0].details[0].sets,3)
    const draft={name:'Sessão teste',date:'2026-12-19',duration:'3',notes:'',exercises:[{name:'Supino',sets:[{reps:5,weightKg:10,completed:true}]}]}
    assert.equal((await request('/fitness-plans/draft',{...opts,method:'PUT',body:draft})).status,204)
    assert.deepEqual((await request('/fitness-plans/draft',opts)).data.draft,draft)
    assert.equal((await request('/fitness-plans/draft',other)).data.draft,null)
    assert.equal((await request('/fitness-plans/draft',{...opts,method:'DELETE'})).status,204)
    const custom=await request('/fitness-plans/exercises',{...opts,method:'POST',body:{name:'Exercício pessoal',muscleGroup:'Peito',equipment:'Outro',custom:true,favorite:true}})
    assert.equal(custom.status,200)
    assert.deepEqual((await request('/fitness-plans/exercises',other)).data.entries,[])
    assert.equal((await request('/fitness-plans/exercises/'+custom.data.id,{...other,method:'DELETE'})).status,404)
    assert.equal((await request('/fitness-plans/exercises/'+custom.data.id,{...opts,method:'DELETE'})).status,204)
    const cardio=await request('/fitness-plans/cardio',{...opts,method:'POST',body:{activity:'Caminhada',performedOn:'2026-12-19',minutes:15,distanceKm:1,notes:''}})
    assert.equal(cardio.status,201)
    assert.deepEqual((await request('/fitness-plans/cardio',other)).data.entries,[])
    assert.equal((await request('/fitness-plans/cardio/'+cardio.data.id,{...opts,method:'DELETE'})).status,204)
    const weight=await request('/fitness-plans/weight',{...opts,method:'POST',body:{measuredOn:'2026-12-01',kilograms:70}})
    assert.equal(weight.status,201)
    assert.equal((await request('/fitness-plans/weight',{...opts,method:'POST',body:{measuredOn:'2026-12-01',kilograms:71}})).data.id,weight.data.id)
    assert.deepEqual((await request('/fitness-plans',other)).data,{plans:[],weights:[]})
    const exported=(await request('/privacy/export',opts)).data
    assert.equal(exported.workoutPlans[0].weekday,2)
    assert.equal(exported.bodyWeightEntries[0].kilograms,71)
    assert.equal((await request('/fitness-plans/plans/'+plan.data.id,{...opts,method:'DELETE'})).status,204)
    assert.equal((await request('/fitness-plans/weight/'+weight.data.id,{...opts,method:'DELETE'})).status,204)
  })
  await check('biblioteca: catálogo simulado, estante vazia, edição, exportação e isolamento', async () => {
    const opts={cookie:a.cookie}, other={cookie:b.cookie}
    assert.equal((await request('/library')).status,401)
    assert.deepEqual((await request('/library',opts)).data.books,[])
    assert.equal((await request('/library/reader/55752')).status,401)
    assert.equal((await request('/library/reader/12345',opts)).status,404)
    assert.equal((await request('/library/reader/55752',opts)).status,200)
    assert.equal((await request('/library/catalog?topic=fiction',opts)).status,200)
    const catalog=await request('/library/catalog?search=teste&language=pt',opts)
    assert.equal(catalog.status,200)
    assert.equal(catalog.data.results.length,1)
    const row=await request('/library',{...opts,method:'POST',body:{gutenbergId:12345}})
    assert.equal(row.status,201)
    assert.deepEqual((await request('/library',other)).data.books,[])
    const body={progress:42,favorite:true,notes:'Nota sintética',collection:'Clássicos'}
    assert.equal((await request('/library/'+row.data.id,{...other,method:'PUT',body})).status,404)
    assert.equal((await request('/library/'+row.data.id,{...opts,method:'PUT',body})).status,204)
    assert.equal((await request('/library',opts)).data.books[0].progress,42)
    const reading={progress:53,position:'epubcfi(/6/2)',format:'epub',seconds:75}
    assert.equal((await request('/library/'+row.data.id+'/reading',{...other,method:'PATCH',body:reading})).status,404)
    assert.equal((await request('/library/'+row.data.id+'/reading',{...opts,method:'PATCH',body:{...reading,seconds:-1}})).status,400)
    assert.equal((await request('/library/'+row.data.id+'/reading',{...opts,method:'PATCH',body:reading})).status,204)
    const savedReading=(await request('/library',opts)).data.books[0]
    assert.equal(savedReading.progress,53)
    assert.equal(savedReading.collection,'Clássicos')
    assert.equal(savedReading.readerPosition,reading.position)
    assert.equal(savedReading.readingSeconds,75)
    assert.equal(savedReading.readerFormat,'epub')
    assert.equal((await request('/library/epub/55752')).status,401)
    assert.equal((await request('/library/epub/12345',opts)).status,404)
    assert.equal((await request('/library/audio/12345',opts)).status,404)
    const audioBook=await request('/library',{...opts,method:'POST',body:{gutenbergId:55752}})
    assert.equal(audioBook.status,201)
    const audioPath='/library/'+audioBook.data.id+'/audio'
    assert.equal((await request(audioPath,{...other,method:'PATCH',body:{chapter:2,seconds:45}})).status,404)
    assert.equal((await request(audioPath,{...opts,method:'PATCH',body:{chapter:2,seconds:45}})).status,204)
    const audioSaved=(await request('/library',opts)).data.books.find(b=>b.id===audioBook.data.id)
    assert.equal(audioSaved.audioChapter,2);assert.equal(audioSaved.audioSeconds,45)
    assert.equal((await request('/library/'+audioBook.data.id,{...opts,method:'DELETE'})).status,204)
    assert.equal((await request('/privacy/export',opts)).data.libraryBooks[0].notes,'Nota sintética')
    assert.equal((await request('/library/'+row.data.id,{...opts,method:'DELETE'})).status,204)
  })
  await check('planejamento financeiro: limites, recorrência concorrente e isolamento', async()=>{
    const opts={cookie:a.cookie},other={cookie:b.cookie},month='2026-02'
    const url='/finance-planning?month='+month
    assert.equal((await request(url)).status,401)
    assert.deepEqual((await request(url,opts)).data,{budgets:[],recurring:[],goals:[]})
    const budget=await request('/finance-planning/budgets',{...opts,method:'POST',body:{month,category:'Teste módulo',limitCents:5000}})
    assert.equal(budget.status,201)
    const plan=await request('/finance-planning/recurring',{...opts,method:'POST',body:{name:'Conta sintética',category:'Teste módulo',type:'expense',amountCents:1234,day:31}})
    assert.equal(plan.status,201)
    const endpoint='/finance-planning/recurring/'+plan.data.id+'/post'
    assert.equal((await request(endpoint,{...other,method:'POST',body:{month}})).status,404)
    const results=await Promise.all([request(endpoint,{...opts,method:'POST',body:{month}}),request(endpoint,{...opts,method:'POST',body:{month}})])
    assert.deepEqual(results.map(r=>r.status).sort(),[201,409])
    const overview=(await request(url,opts)).data
    assert.equal(overview.budgets[0].spentCents,1234)
    assert.equal(overview.recurring[0].posted,true)
    const goal=await request('/finance-planning/goals',{...opts,method:'POST',body:{name:'Meta sintética',targetCents:10000,savedCents:0}})
    assert.equal(goal.status,201)
    assert.equal((await request('/finance-planning/goals/'+goal.data.id,{...other,method:'DELETE'})).status,404)
    assert.equal((await request('/privacy/export',opts)).data.savingsGoals.length,1)
    const posting=await prisma.recurringPosting.findFirst({where:{userId:a.id}})
    assert.equal((await request('/finance/transactions/'+posting.transactionId,{...opts,method:'DELETE'})).status,204)
    for(const [kind,id] of [['budgets',budget.data.id],['recurring',plan.data.id],['goals',goal.data.id]])assert.equal((await request('/finance-planning/'+kind+'/'+id,{...opts,method:'DELETE'})).status,204)
  })
  await check('sessões de foco: persistência, concorrência, finalização e isolamento', async()=>{
    const opts={cookie:a.cookie},other={cookie:b.cookie}
    assert.equal((await request('/productivity')).status,401)
    assert.equal((await request('/productivity',opts)).data.active,null)
    const body={topic:'Estudo sintético',category:'study',targetMinutes:25}
    const started=await Promise.all([request('/productivity',{...opts,method:'POST',body}),request('/productivity',{...opts,method:'POST',body})])
    assert.deepEqual(started.map(r=>r.status).sort(),[201,409])
    const id=started.find(r=>r.status===201).data.id
    assert.equal((await request('/productivity',opts)).data.active.id,id)
    assert.equal((await request('/productivity',other)).data.active,null)
    assert.equal((await request('/productivity/'+id+'/finish',{...other,method:'POST'})).status,404)
    assert.equal((await request('/productivity/'+id+'/finish',{...opts,method:'POST'})).status,204)
    assert.equal((await request('/productivity',opts)).data.history[0].id,id)
    assert.equal((await request('/privacy/export',opts)).data.focusSessions.length,1)
    assert.equal((await request('/productivity/'+id,{...opts,method:'DELETE'})).status,204)
  })
  await check('código de e-mail: expiração, uso único e consumo concorrente em PostgreSQL', async () => {
    const stored = await prisma.user.findUnique({ where: { id: a.id } })
    const code = '012345', hash = emailLoginHash(a.email, stored.passwordHash, code)
    await prisma.user.update({ where: { id: a.id }, data: { emailLoginCodeHash: hash, emailLoginCodeExpiresAt: new Date(Date.now() - 1000), emailLoginCodeAttempts: 0 } })
    assert.equal(await verifyEmailLogin(a.email, code), null)
    await prisma.user.update({ where: { id: a.id }, data: { emailLoginCodeExpiresAt: new Date(Date.now() + 60000) } })
    const results = await Promise.all([verifyEmailLogin(a.email, code), verifyEmailLogin(a.email, code)])
    assert.equal(results.filter(Boolean).length, 1)
    assert.equal(await verifyEmailLogin(a.email, code), null)
    assert.ok((await prisma.user.findUnique({ where: { id: a.id } })).emailVerifiedAt)
  })
  await check('cadastro e login de duas contas', async () => {
    const login = await request('/auth/login', { method: 'POST', body: { email: a.email, password } })
    assert.equal(login.status, 200)
    assert.equal((await request('/auth/me', { cookie: login.cookie })).data.user.id, a.id)
    assert.equal((await request('/auth/login', { method: 'POST', body: { email: a.email, password: 'wrong' } })).status, 401)
  })
  await check('onboarding persistido', async () => {
    assert.equal((await request('/onboarding', { cookie: a.cookie, method: 'PUT', body: { areas: ['tasks'], goals: [], timezone: 'America/Sao_Paulo' } })).status, 200)
    assert.equal((await request('/onboarding', { cookie: a.cookie })).data.onboarding.completed, true)
  })
  await check('origem não autorizada', async () => {
    assert.equal((await request('/tasks', { cookie: a.cookie, method: 'POST', origin: 'https://evil.example', body: { title: 'blocked' } })).status, 403)
  })
  const now = new Date().toISOString()
  const modules = [
    { path: '/tasks', body: { title: 'Tarefa auditada', priority: 'medium', status: 'pending' } },
    { path: '/goals', body: { title: 'Meta auditada', progress: 0, status: 'active' } },
    { path: '/habits', body: { name: 'Hábito auditado', frequency: 'daily', targetPerWeek: 7 } },
    { path: '/workouts', key: 'workout', list: 'workouts', body: { name: 'Treino auditado', performedAt: now, durationMinutes: 20, exercises: [{ name: 'Agachamento', sets: [{ reps: 10, weightKg: 20, completed: true }] }] } },
    { path: '/nutrition/meals', key: 'meal', list: 'meals', body: { name: 'Refeição auditada', consumedAt: now, items: [{ name: 'Arroz', calories: 100, proteinGrams: 2, carbGrams: 22, fatGrams: 1 }] } },
    { path: '/finance/transactions', key: 'transaction', list: 'transactions', body: { type: 'expense', amount: 12.34, description: '=1+1', occurredAt: now } },
  ]
  for (const module of modules) {
    await check(`persistência, edição e isolamento ${module.path}`, async () => {
      const created = await request(module.path, { cookie: a.cookie, method: 'POST', body: module.body })
      assert.equal(created.status, 201)
      const item = module.key ? created.data[module.key] : created.data
      module.id = item.id
      const listA = (await request(module.path, { cookie: a.cookie })).data
      const listB = (await request(module.path, { cookie: b.cookie })).data
      assert.ok((module.list ? listA[module.list] : listA).some(row => row.id === item.id))
      assert.equal((module.list ? listB[module.list] : listB).length, 0)
      assert.equal((await request(`${module.path}/${item.id}`, { cookie: b.cookie, method: 'PUT', body: module.body })).status, 404)
      assert.equal((await request(`${module.path}/${item.id}`, { cookie: b.cookie, method: 'DELETE' })).status, 404)
      assert.equal((await request(`${module.path}/${item.id}`, { cookie: a.cookie, method: 'PUT', body: module.body })).status, 200)
    })
  }
  await check('calendário, água e resumos', async () => {
    const event = await request('/calendar/events', { cookie: a.cookie, method: 'POST', body: { title: 'Evento auditado', startsAt: now } })
    assert.equal(event.status, 201)
    assert.equal((await request(`/calendar/events/${event.data.id}`, { cookie: b.cookie, method: 'DELETE' })).status, 404)
    assert.equal((await request('/nutrition/water', { cookie: a.cookie, method: 'POST', body: { amountMl: 250, consumedAt: now } })).status, 201)
    for (const path of ['/dashboard', '/analytics', '/finance/summary', '/workouts/summary', '/habits/summary', '/nutrition/summary', '/tasks/summary', '/goals/summary', '/calendar/summary', '/insights', '/notifications', '/account/settings']) {
      assert.equal((await request(path, { cookie: a.cookie })).status, 200, path)
    }
  })
  await check('vínculos entre registros do mesmo usuário', async () => {
    const body = { sourceType: 'task', sourceId: modules[0].id, targetType: 'goal', targetId: modules[1].id }
    assert.equal((await request('/integrations', { cookie: b.cookie, method: 'POST', body })).status, 404)
    assert.equal((await request('/integrations', { cookie: a.cookie, method: 'POST', body })).status, 201)
    await request(`/tasks/${modules[0].id}/status`, { cookie: a.cookie, method: 'PATCH', body: { status: 'completed' } })
    const graph = await request('/integrations', { cookie: a.cookie })
    assert.equal(graph.data.links[0].source.title, 'Tarefa auditada')
  })
  await check('assistente determinístico sem Gemini', async () => {
    const reply = await request('/assistant/ask', { cookie: a.cookie, method: 'POST', body: { question: 'Qual é meu saldo?' } })
    assert.equal(reply.status, 200)
    assert.equal(reply.data.source, 'deterministic')
    assert.ok((await request('/assistant/history', { cookie: a.cookie })).data.messages.length >= 2)
  })
  await check('assistente local propõe tarefa sem Gemini e respeita isolamento de contas', async () => {
    const title = 'Revisar relatorio ' + randomUUID()
    const reply = await request('/assistant/ask', { cookie: a.cookie, method: 'POST', body: { question: 'Crie uma tarefa para ' + title } })
    assert.equal(reply.status, 200)
    assert.equal(reply.data.source, 'deterministic')
    assert.equal(reply.data.intent, 'action.preview')
    const id = reply.data.actionProposal.id
    assert.equal(await prisma.task.count({ where: { userId: a.id, title } }), 0)
    assert.equal((await request('/assistant/actions/' + id + '/confirm', { cookie: b.cookie, method: 'POST' })).status, 404)
    assert.equal((await request('/assistant/actions/' + id + '/confirm', { cookie: a.cookie, method: 'POST' })).status, 200)
    assert.equal(await prisma.task.count({ where: { userId: a.id, title } }), 1)
    assert.equal(await prisma.task.count({ where: { userId: b.id, title } }), 0)
  })
  await check('conversas independentes, briefing e cancelamento ao limpar', async () => {
    const conversationId = randomUUID(), title = 'Sessao separada ' + randomUUID()
    const path = '/assistant/history?conversationId=' + conversationId
    const reply = await request('/assistant/ask', { cookie: a.cookie, method: 'POST', body: { question: 'Crie uma tarefa para ' + title, conversationId, useContext: false } })
    assert.equal(reply.status, 200)
    assert.equal(reply.data.intent, 'action.preview')
    assert.equal((await request(path, { cookie: a.cookie })).data.messages.length, 2)
    assert.equal((await request(path, { cookie: b.cookie })).data.messages.length, 0)
    const sessions = await request('/assistant/conversations', { cookie: a.cookie })
    assert.ok(sessions.data.conversations.some(session => session.id === conversationId))
    assert.ok(!(await request('/assistant/conversations', { cookie: b.cookie })).data.conversations.some(session => session.id === conversationId))
    assert.equal((await request('/assistant/briefing?period=week', { cookie: a.cookie })).status, 200)
    assert.equal((await request(path, { cookie: a.cookie, method: 'DELETE' })).status, 204)
    assert.equal((await request(path, { cookie: a.cookie })).data.messages.length, 0)
    assert.ok((await request('/assistant/history', { cookie: a.cookie })).data.messages.length >= 2)
    assert.equal((await prisma.assistantActionProposal.findUnique({ where: { id: reply.data.actionProposal.id } })).status, 'cancelled')
    assert.equal(await prisma.task.count({ where: { userId: a.id, title } }), 0)
  })
  await check('regra condicional de leitura: confirmação, contagem, idempotência e isolamento', async()=>{
    const opts={cookie:a.cookie}, other={cookie:b.cookie}
    // The full suite performs hundreds of requests from one loopback IP.
    // Respect the unchanged application-wide limit before this new group.
    const budget=await request('/library/reading-rules',opts)
    assert.equal(budget.status,200)
    const remaining=Number(budget.headers.get('ratelimit-remaining'))
    const reset=Number(budget.headers.get('ratelimit-reset'))
    if(remaining<55&&reset>0){
      const wait=Math.min(61_000,Math.max(0,reset*1000-Date.now()+250))
      await new Promise(resolve=>setTimeout(resolve,wait))
    }
    const title='20 flexões'
    const followupId=randomUUID()
    const clarification=await request('/assistant/ask',{...opts,method:'POST',body:{question:'Quando eu ler 10 páginas',conversationId:followupId}})
    assert.equal(clarification.data.intent,'automation.clarify')
    const followup=await request('/assistant/ask',{...opts,method:'POST',body:{question:'20 flexões',conversationId:followupId}})
    assert.equal(followup.data.intent,'automation.reading.preview')
    assert.equal((await request('/assistant/actions/'+followup.data.actionProposal.id+'/cancel',{...opts,method:'POST'})).status,204)
    const reply=await request('/assistant/ask',{...opts,method:'POST',body:{question:'quero que voce monte um noegocio para min quando eu ler 10 pagian eu vou fazer 20 flexão',conversationId:randomUUID()}})
    assert.equal(reply.status,200)
    assert.equal(reply.data.intent,'automation.reading.preview')
    const id=reply.data.actionProposal.id
    assert.equal(await prisma.readingRule.count({where:{userId:a.id}}),0)
    assert.equal((await request('/assistant/actions/'+id+'/confirm',{...other,method:'POST'})).status,404)
    assert.equal((await request('/assistant/actions/'+id+'/confirm',{...opts,method:'POST'})).status,200)
    assert.equal((await request('/assistant/actions/'+id+'/confirm',{...opts,method:'POST'})).status,409)
    const rules=await request('/library/reading-rules',opts)
    const rule=rules.data.rules[0]
    assert.equal(rule.pages,10)
    assert.equal(rule.taskTitle,title)
    assert.equal((await request('/library/reading-rules',other)).data.rules.length,0)
    assert.equal((await request('/library/reading-rules/'+rule.id,{...other,method:'PATCH',body:{isEnabled:false}})).status,404)
    const first=await request('/library/reading-pages',{...opts,method:'POST',body:{requestId:randomUUID(),pages:6}})
    assert.equal(first.status,200)
    assert.equal(first.data.tasksCreated,0)
    const requestId=randomUUID()
    const second=await request('/library/reading-pages',{...opts,method:'POST',body:{requestId,pages:7}})
    assert.equal(second.status,200)
    assert.equal(second.data.tasksCreated,1)
    assert.equal((await request('/library/reading-pages',{...opts,method:'POST',body:{requestId,pages:7}})).data.duplicate,true)
    assert.equal((await request('/library/reading-rules',opts)).data.rules[0].remainder,3)
    assert.equal(await prisma.task.count({where:{userId:a.id,title}}),1)
    assert.equal(await prisma.task.count({where:{userId:b.id,title}}),0)
    assert.equal((await request('/library/reading-rules/'+rule.id,{...opts,method:'PATCH',body:{isEnabled:false}})).status,204)
    assert.equal((await request('/library/reading-pages',{...opts,method:'POST',body:{requestId:randomUUID(),pages:20}})).data.tasksCreated,0)
    assert.equal((await request('/assistant/preference',{...opts,method:'PUT',body:{focus:'reading'}})).status,200)
    assert.equal((await request('/assistant/preference',opts)).data.focus,'reading')
    assert.equal((await request('/assistant/preference',other)).data.focus,'balanced')
    const exportData=(await request('/privacy/export',opts)).data
    assert.equal(exportData.readingRules.length,1)
    assert.equal(exportData.readingPageLogs.length,3)
    assert.equal((await request('/library/reading-rules/'+rule.id,{...opts,method:'DELETE'})).status,204)
  })
  await check('atividade → cofrinho exige duas confirmações e protege contra duplicação',async()=>{
    const opts={cookie:a.cookie},other={cookie:b.cookie}
    const path='/assistant/activity-rules'
    const reply=await request('/assistant/ask',{...opts,method:'POST',body:{question:'quero que voce crie uma atividade para min a cada vez q eu fazer 30 flexão eu vou colocar 10 reais no cofrinho',conversationId:randomUUID()}})
    assert.equal(reply.data.intent,'activity.preview')
    assert.equal((await request(path,opts)).data.rules.length,0)
    const confirm='/assistant/actions/'+reply.data.actionProposal.id+'/confirm'
    assert.equal((await request(confirm,{...opts,method:'POST'})).status,200)
    assert.equal((await request(confirm,{...opts,method:'POST'})).status,409)
    const goal=await prisma.savingsGoal.create({data:{userId:a.id,name:'Cofrinho',targetCents:50000}})
    const post=async reps=>request('/workouts',{...opts,method:'POST',body:{name:'Série de teste',performedAt:new Date().toISOString(),exercises:[{name:'Flexão de braço',sets:[{reps,completed:true},{reps:100,completed:false}]}]}})
    assert.equal((await post(20)).status,201)
    assert.equal((await request(path,opts)).data.rules[0].progress.pushup,20)
    assert.equal((await post(15)).status,201)
    const state=(await request(path,opts)).data
    assert.equal(state.rules[0].progress.pushup,5)
    assert.equal(state.rewards[0].cents,1000)
    assert.equal(state.goals.find(g=>g.id===goal.id).savedCents,0)
    const endpoint=path+'/rewards/'+state.rewards[0].id
    const body={decision:'confirm',goalId:goal.id,cents:1000}
    assert.equal((await request(endpoint,{...other,method:'POST',body})).status,409)
    const results=await Promise.all([1,2].map(()=>request(endpoint,{...opts,method:'POST',body})))
    assert.deepEqual(results.map(r=>r.status).sort(),[204,409])
    assert.equal((await prisma.savingsGoal.findUniqueOrThrow({where:{id:goal.id}})).savedCents,1000)
    assert.equal((await request('/privacy/export',opts)).data.activityRewards[0].status,'confirmed')
  })
  await check('salário, conclusão de livro e nova meta geram resultados isolados',async()=>{
    const opts={cookie:a.cookie},path='/assistant/activity-rules'
    for(const [metric,reward] of [['salary',{kind:'percent',percent:20}],['book',{kind:'recommend'}],['goal',{kind:'goal',title:'Próxima meta'}]]){
      const created=await request(path,{...opts,method:'POST',body:{conditions:[{metric,target:1}],reward}})
      assert.equal(created.status,201)
    }
    assert.equal((await request('/finance/transactions',{...opts,method:'POST',body:{type:'income',amount:100,description:'Salário',occurredAt:now}})).status,201)
    const book=await request('/library',{...opts,method:'POST',body:{gutenbergId:55752}})
    const goal=await prisma.goal.create({data:{userId:a.id,title:'Meta anterior'}})
    for(let i=0;i<2;i++){
      assert.equal((await request('/library/'+book.data.id,{...opts,method:'PUT',body:{progress:100,favorite:false,notes:''}})).status,204)
      assert.equal((await request('/goals/'+goal.id,{...opts,method:'PUT',body:{title:goal.title,progress:100,status:'completed'}})).status,200)
    }
    const {rewards}=(await request(path,opts)).data
    assert.equal(rewards.filter(r=>r.status==='recommend').length,1)
    assert.equal(rewards.filter(r=>r.status==='goal').length,1)
    assert.equal(rewards.find(r=>r.status==='pending').cents,2000)
    assert.equal(await prisma.goal.count({where:{userId:a.id,title:'Próxima meta'}}),1)
  })
  await check('confirmação concorrente executa uma única tarefa', async () => {
    const title = `Atomic-${randomUUID()}`
    const proposal = await prisma.assistantActionProposal.create({ data: { userId: a.id, actionType: 'create_task', payloadJson: JSON.stringify({ title }), expiresAt: new Date(Date.now() + 60_000) } })
    const results = await Promise.allSettled([executeProposal(a.id, proposal.id), executeProposal(a.id, proposal.id)])
    assert.equal(results.filter(result => result.status === 'fulfilled').length, 1)
    assert.equal(await prisma.task.count({ where: { userId: a.id, title } }), 1)
  })
  await check('confirmação concorrente executa uma única automação', async () => {
    const name = `Atomic-${randomUUID()}`
    const automation = { name, actionType: 'create_task', frequency: 'daily', hour: 8, timezone: 'America/Sao_Paulo', payload: { title: name } }
    const proposal = await prisma.assistantActionProposal.create({ data: { userId: a.id, actionType: 'create_automation', payloadJson: JSON.stringify({ automation }), expiresAt: new Date(Date.now() + 60_000) } })
    const results = await Promise.allSettled([executeAutomationProposal(a.id, proposal.id), executeAutomationProposal(a.id, proposal.id)])
    assert.equal(results.filter(result => result.status === 'fulfilled').length, 1)
    assert.equal(await prisma.automation.count({ where: { userId: a.id, name } }), 1)
  })
  await check('ação composta inválida reverte todos os efeitos', async () => {
    const title = `Rollback-${randomUUID()}`
    const proposal = await prisma.assistantActionProposal.create({ data: { userId: a.id, actionType: 'composite', payloadJson: JSON.stringify({ version: 2, actions: [{ actionType: 'create_task', payload: { title } }, { actionType: 'create_task', payload: { title: '' } }] }), expiresAt: new Date(Date.now() + 60_000) } })
    await assert.rejects(executeProposal(a.id, proposal.id))
    assert.equal(await prisma.task.count({ where: { userId: a.id, title } }), 0)
    assert.equal((await prisma.assistantActionProposal.findUnique({ where: { id: proposal.id } })).status, 'pending')
  })
  await check('exportação sem credenciais e CSV sem fórmula executável', async () => {
    const exported = await request('/privacy/export', { cookie: a.cookie })
    assert.equal(exported.status, 200)
    assert.equal(JSON.stringify(exported.data).includes('passwordHash'), false)
    const csv = await request('/privacy/export?format=csv&module=finance', { cookie: a.cookie })
    assert.equal(csv.status,200)
    assert.equal(typeof csv.data,'string')
    assert.ok(csv.data.includes("'=1+1"))
  })
  await check('automação atrasada recupera uma única execução do dia', async () => {
    const title = `Recovery-${randomUUID()}`
    const automation = await prisma.automation.create({ data: { userId: a.id, name: title, actionType: 'create_task', payloadJson: JSON.stringify({ title }), frequency: 'daily', hour: 0, minute: 0, timezone: 'UTC' } })
    const now = new Date()
    await Promise.all([processDueAutomations(now), processDueAutomations(now)])
    assert.equal(await prisma.task.count({ where: { userId: a.id, title } }), 1)
    assert.ok((await prisma.automation.findUnique({ where: { id: automation.id } })).lastRunKey)
  })
  await check('falha de automação permite nova tentativa sem efeito parcial', async () => {
    const title = `Retry-${randomUUID()}`
    const automation = await prisma.automation.create({ data: { userId: a.id, name: title, actionType: 'create_task', payloadJson: '{}', frequency: 'daily', hour: 0, minute: 0, timezone: 'UTC' } })
    await processDueAutomations()
    assert.equal((await prisma.automation.findUnique({ where: { id: automation.id } })).lastRunKey, null)
    await prisma.automation.update({ where: { id: automation.id }, data: { payloadJson: JSON.stringify({ title }) } })
    await processDueAutomations()
    assert.equal(await prisma.task.count({ where: { userId: a.id, title } }), 1)
  })
  for (const module of modules) {
    await check(`exclusão ${module.path}`, async () => assert.equal((await request(`${module.path}/${module.id}`, { cookie: a.cookie, method: 'DELETE' })).status, 204))
  }
  await check('troca de senha revoga sessão anterior e renova a atual', async () => {
    const changed = await request('/account/password', { cookie: a.cookie, method: 'PUT', body: { currentPassword: password, newPassword: password + '2' } })
    assert.equal(changed.status, 204)
    assert.equal((await request('/auth/me', { cookie: a.cookie })).status, 401)
    assert.equal((await request('/auth/me', { cookie: changed.cookie })).status, 200)
  })
  await check('exclusão de conta exige senha e remove dados vinculados', async () => {
    assert.equal((await request('/privacy/account', { cookie: b.cookie, method: 'DELETE', body: { password: 'wrong', confirmation: 'EXCLUIR' } })).status, 400)
    assert.equal((await request('/privacy/account', { cookie: b.cookie, method: 'DELETE', body: { password, confirmation: 'EXCLUIR' } })).status, 204)
    assert.equal((await request('/auth/me', { cookie: b.cookie })).status, 401)
  })
  console.log(`Integração OK: ${checks} verificações reais com PostgreSQL descartável.`)
} finally {
  await prisma.user.deleteMany({ where: { id: { in: users } } })
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  await prisma.$disconnect()
  globalThis.fetch = upstreamFetch
}

