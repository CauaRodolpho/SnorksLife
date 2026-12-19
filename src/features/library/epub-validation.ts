// ZIP central directory preflight: reject encrypted/ZIP64 and excessive archives.
export function validateEpubArchive(buffer:ArrayBuffer){
 const d=new DataView(buffer),n=d.byteLength
 if(n<22||n>15_000_000||d.getUint32(0,true)!==0x04034b50)throw Error('Arquivo EPUB inválido ou maior que 15 MB.')
 let end=-1
 for(let i=n-22;i>=Math.max(0,n-65557);i--){if(d.getUint32(i,true)===0x06054b50&&i+22+d.getUint16(i+20,true)===n){end=i;break}}
 if(end<0||d.getUint16(end+4,true)!==0||d.getUint16(end+6,true)!==0)throw Error('Arquivo EPUB inválido.')
 const count=d.getUint16(end+10,true),size=d.getUint32(end+12,true),offset=d.getUint32(end+16,true)
 if(!count||count>4000||offset+size>end)throw Error('Arquivo EPUB excede os limites de leitura.')
 let pos=offset,total=0
 for(let i=0;i<count;i++){
  if(pos+46>end||d.getUint32(pos,true)!==0x02014b50)throw Error('Arquivo EPUB inválido.')
  const flags=d.getUint16(pos+8,true),compressed=d.getUint32(pos+20,true),original=d.getUint32(pos+24,true)
  total+=original
  if(flags&1||compressed>n||original>15_000_000||total>60_000_000)throw Error('EPUB protegido ou excede o limite de extração.')
  pos+=46+d.getUint16(pos+28,true)+d.getUint16(pos+30,true)+d.getUint16(pos+32,true)
 }
 if(pos!==offset+size)throw Error('Arquivo EPUB inválido.')
}
