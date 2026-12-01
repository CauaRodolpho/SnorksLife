const base=(process.env.APP_URL||process.argv[2]||'').replace(/\/$/,'')
if(!base){
  console.error('Informe APP_URL, ex.: APP_URL=https://app.exemplo.com pnpm smoke')
  process.exit(1)
}

const checks=[
  {name:'Frontend',url:`${base}/`,mime:/text\/html/,validate:text=>/id=["']root["']/.test(text)},
  {name:'API health',url:`${base}/api/health`,mime:/application\/json/,validate:text=>JSON.parse(text).status==='ok'},
  {name:'API ready',url:`${base}/api/ready`,mime:/application\/json/,validate:text=>{const data=JSON.parse(text);return data.status==='ready'&&data.database==='ok'}},
  {name:'Manifest',url:`${base}/manifest.webmanifest`,mime:/application\/(manifest\+json|json)/,validate:text=>{const data=JSON.parse(text);return Boolean(data.name&&data.start_url&&data.icons?.length)}},
  {name:'Service Worker',url:`${base}/sw.js`,mime:/(application|text)\/javascript/,validate:text=>text.includes('addEventListener')&&text.includes('fetch')},
]

let failed=false
for(const check of checks){
  try{
    const response=await fetch(check.url,{redirect:'follow',signal:AbortSignal.timeout(15_000)})
    const body=await response.text()
    const ok=response.status===200 && check.mime.test(response.headers.get('content-type')??'') && check.validate(body)
    console.log(`${ok?'OK':'FAIL'} ${check.name}: ${response.status} ${check.url}`)
    if(!ok)failed=true
  }catch(error){
    failed=true
    console.error(`FAIL ${check.name}: ${error instanceof Error?error.message:String(error)}`)
  }
}
if(failed)process.exit(1)
console.log('Smoke test concluído com sucesso.')
