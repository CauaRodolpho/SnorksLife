import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const config={"dirs":["src"],"entry":"src/styles/global.css","palette":"src/styles/palette.css"};
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(path.join(dir,entry.name)):[path.join(dir,entry.name)]);}
const sources=config.dirs.flatMap(dir=>files(path.join(root,dir))).filter(file=>/\.(tsx?|jsx?|css|html)$/.test(file)&&!(/\.spec\.|\.test\./.test(file)));
const palette=fs.readFileSync(path.join(root,config.palette),'utf8');
const declared=new Set([...palette.matchAll(/(--ds-[\w-]+)\s*:/g)].map(match=>match[1]));
test('a paleta é a única fonte de literais de cor no CSS',()=>{
 for(const file of sources.filter(file=>file.endsWith('.css')&&file!==path.join(root,config.palette))){const text=fs.readFileSync(file,'utf8');assert.doesNotMatch(text,/#[\da-f]{3,8}\b|(?:rgba?|hsla?|oklch)\(\s*[\d.]/i,path.relative(root,file));}
});
test('componentes não usam hexadecimal arbitrário em utilities',()=>{
 for(const file of sources){assert.doesNotMatch(fs.readFileSync(file,'utf8'),/\[#[\da-f]{3,8}\]/i,path.relative(root,file));}
});
test('referências de paleta estão definidas e a fonte é importada',()=>{
 assert.ok(declared.size>0);
 for(const file of sources){for(const match of fs.readFileSync(file,'utf8').matchAll(/var\((--ds-[\w-]+)\)/g))assert.ok(declared.has(match[1]),path.relative(root,file)+': '+match[1]);}
 const allStyles=sources.filter(file=>file.endsWith('.css')).map(file=>fs.readFileSync(file,'utf8')).join('\n');assert.match(allStyles,/@import[^;]*palette\.css/);
});
