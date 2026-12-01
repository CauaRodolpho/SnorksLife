import { readFile } from 'node:fs/promises'

const path=process.argv[2]||'.env.production.compose'
const raw=await readFile(path,'utf8')
const env=Object.fromEntries(
  raw.split(/\r?\n/)
    .map(line=>line.trim())
    .filter(line=>line && !line.startsWith('#') && line.includes('='))
    .map(line=>{const i=line.indexOf('=');return [line.slice(0,i),line.slice(i+1)]})
)

const errors=[]
const required=['POSTGRES_DB','POSTGRES_USER','POSTGRES_PASSWORD','JWT_SECRET','APP_URL']
for(const key of required){
  if(!env[key])errors.push(`${key} é obrigatório.`)
}
if(env.POSTGRES_PASSWORD?.includes('troque-por'))errors.push('POSTGRES_PASSWORD ainda usa valor de exemplo.')
if((env.JWT_SECRET?.length??0)<48)errors.push('JWT_SECRET deve ter ao menos 48 caracteres.')
if(env.JWT_SECRET?.includes('troque-por'))errors.push('JWT_SECRET ainda usa valor de exemplo.')
try{
  const url=new URL(env.APP_URL)
  if(url.protocol!=='https:')errors.push('APP_URL deve usar HTTPS.')
}catch{errors.push('APP_URL inválida.')}

if(Boolean(env.VAPID_PUBLIC_KEY)!==Boolean(env.VAPID_PRIVATE_KEY)){
  errors.push('VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY devem ser configuradas juntas.')
}

if(errors.length){
  console.error('Falha na validação do ambiente de produção:')
  for(const error of errors)console.error(`- ${error}`)
  process.exit(1)
}
console.log('Ambiente de produção válido.')
