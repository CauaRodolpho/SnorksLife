import { readdir,stat } from 'node:fs/promises'
import { join,relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root=fileURLToPath(new URL('../dist/',import.meta.url))
const limits={js:700*1024,css:250*1024}
let failed=false

async function walk(dir){
  const out=[]
  for(const name of await readdir(dir)){
    const path=join(dir,name)
    const info=await stat(path)
    if(info.isDirectory())out.push(...await walk(path))
    else out.push({path,size:info.size})
  }
  return out
}

const files=await walk(root)
for(const file of files){
  const rel=relative(root,file.path)
  if(rel.endsWith('.js')&&file.size>limits.js){console.error(`JS chunk grande: ${rel} ${(file.size/1024).toFixed(1)} KB`);failed=true}
  if(rel.endsWith('.css')&&file.size>limits.css){console.error(`CSS grande: ${rel} ${(file.size/1024).toFixed(1)} KB`);failed=true}
}
if(failed)process.exit(1)
console.log(`Bundle check OK (${files.length} arquivos).`)
