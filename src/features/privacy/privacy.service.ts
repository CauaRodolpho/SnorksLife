import { http } from '@/services/http'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'

async function download(path: string) {
  const response = await fetch(`${API_URL}${path}`, { credentials: 'include' })
  if (!response.ok) {
    let message = 'Não foi possível exportar seus dados.'
    try { const data = await response.json() as {message?:string}; if (data.message) message=data.message } catch {}
    throw new Error(message)
  }

  const blob = await response.blob()
  const disposition = response.headers.get('content-disposition') ?? ''
  const match = disposition.match(/filename="([^"]+)"/)
  const filename = match?.[1] ?? 'lifetracker-export'
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export const exportAllData = () => download('/privacy/export?format=json')
export const exportModuleCsv = (moduleName:string) => download(`/privacy/export?format=csv&module=${encodeURIComponent(moduleName)}`)
export const deleteAccount = (data:{password:string;confirmation:'EXCLUIR'}) => http<void>('/privacy/account',{method:'DELETE',body:JSON.stringify(data)})
