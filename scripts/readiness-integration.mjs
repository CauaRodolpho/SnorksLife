import assert from 'node:assert/strict'
import { randomUUID, randomBytes } from 'node:crypto'
import { once } from 'node:events'
const url = process.env.INTEGRATION_DATABASE_URL
if (!url || new URL(url).hostname !== '127.0.0.1' || !new URL(url).pathname.endsWith('_audit')) throw new Error('Somente banco local descartável _audit.')
Object.assign(process.env,{DATABASE_URL:url,DIRECT_URL:url,NODE_ENV:'test',CLIENT_URL:'http://localhost:5173',JWT_SECRET:randomBytes(48).toString('hex'),GEMINI_API_KEY:''})
const {app}=await import('../server/dist/app.js');const {prisma}=await import('../server/dist/config/prisma.js')
const { createUser } = await import('../server/dist/services/auth.service.js')
const { signSession } = await import('../server/dist/utils/jwt.js')
app.set('trust proxy', 1);let testIp='127.0.0.1';
const server=app.listen(0,'127.0.0.1');await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}/api`;const users=[];let checks=0
const password='Local-audit-password-2026!';const nextPassword='Changed-audit-password-2026!'
async function req(path,method='GET',body,cookie){const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',Origin:'http://localhost:5173','X-Forwarded-For':testIp,...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:r.status===204?null:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}}
async function check(name,fn){await fn();checks++;console.log('OK '+name)}
try {
 const email=`readiness-${randomUUID()}@example.invalid`;const fixture=await createUser({name:'Auditoria descartável',email,password});users.push(fixture.id);await prisma.user.update({where:{id:fixture.id},data:{emailVerifiedAt:new Date()}});const cookie=`lifetracker_session=${signSession({sub:fixture.id,email,version:fixture.sessionVersion})}`
 await check('geração exige sessão',async()=>assert.equal((await req('/account/recovery-code','POST',{currentPassword:password})).status,401))
 await check('geração exige senha correta',async()=>assert.equal((await req('/account/recovery-code','POST',{currentPassword:'incorreta'},cookie)).status,400))
 const issued=await req('/account/recovery-code','POST',{currentPassword:password},cookie);assert.equal(issued.status,200);const code=issued.data.code
 await check('código não aparece em exportação',async()=>{const data=await req('/privacy/export');assert.equal(data.status,401);const exported=await req('/privacy/export','GET',undefined,cookie);assert.equal(exported.status,200);assert(!JSON.stringify(exported.data).includes(code));assert(!JSON.stringify(exported.data).includes('recoveryCodeHash'))})
 await check('código guardado como hash',async()=>{const user=await prisma.user.findUnique({where:{id:users[0]}});assert.equal(user.recoveryCodeHash.length,64);assert.notEqual(user.recoveryCodeHash,code)})
 await check('código inválido não altera conta',async()=>assert.equal((await req('/auth/recover','POST',{email,code:'x'.repeat(43),newPassword:nextPassword})).status,400))
 await check('consumo concorrente permite uma recuperação',async()=>{const result=await Promise.all([req('/auth/recover','POST',{email,code,newPassword:nextPassword}),req('/auth/recover','POST',{email,code,newPassword:nextPassword})]);assert.deepEqual(result.map(x=>x.status).sort(),[204,400])})
 await check('sessão antiga revogada',async()=>assert.equal((await req('/auth/me','GET',undefined,cookie)).status,401))
 await check('reutilização rejeitada',async()=>assert.equal((await req('/auth/recover','POST',{email,code,newPassword:nextPassword})).status,400))
 // Each independent test group uses its own simulated local client IP; production limits stay unchanged.
 testIp='127.0.0.2'
 const login=await req('/auth/login','POST',{email,password:nextPassword});await check('login com nova senha',async()=>assert.equal(login.status,200))
 await check('senha antiga rejeitada',async()=>assert.equal((await req('/auth/login','POST',{email,password})).status,401))
 const second=await req('/account/recovery-code','POST',{currentPassword:nextPassword},login.cookie)
 await check('troca normal de senha invalida recuperação',async()=>{assert.equal(second.status,200);assert.equal((await req('/account/password','PUT',{currentPassword:nextPassword,newPassword:password},login.cookie)).status,204);assert.equal((await req('/auth/recover','POST',{email,code:second.data.code,newPassword:nextPassword})).status,400)})
 console.log(`${checks} verificações de recuperação aprovadas.`)
}finally{if(users.length)await prisma.user.deleteMany({where:{id:{in:users}}});await new Promise(resolve=>server.close(resolve));await prisma.$disconnect()}
