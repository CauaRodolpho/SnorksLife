import { useEffect,useState } from 'react'
import { WifiOff } from 'lucide-react'

export function ConnectivityBanner(){
  const[online,setOnline]=useState(()=>navigator.onLine)
  useEffect(()=>{
    const on=()=>setOnline(true),off=()=>setOnline(false)
    window.addEventListener('online',on);window.addEventListener('offline',off)
    return()=>{window.removeEventListener('online',on);window.removeEventListener('offline',off)}
  },[])
  if(online)return null
  return <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-30 flex items-center justify-center gap-2 border-b border-app-warning/30 bg-app-warning/10 px-3 py-2 text-xs font-semibold text-app-warning"><WifiOff size={15}/>Você está offline. Os dados da API não serão atualizados até a conexão voltar.</div>
}
