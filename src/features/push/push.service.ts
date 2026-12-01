import { http } from '@/services/http'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)))
}

export const getPushConfig = () => http<{ enabled:boolean; publicKey:string|null }>('/push/config')
export const getPushStatus = () => http<{ enabled:boolean; devices:number }>('/push/status')

export async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    throw new Error('Este navegador não oferece suporte a Web Push.')
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('Permissão de notificações não concedida.')

  const config = await getPushConfig()
  if (!config.enabled || !config.publicKey) throw new Error('Web Push ainda não está configurado no servidor.')

  const registration = await navigator.serviceWorker.ready
  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(config.publicKey),
    })
  }

  await http('/push/subscribe', { method:'POST', body:JSON.stringify(subscription.toJSON()) })
  return subscription
}

export async function disablePush() {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.getSubscription()
  if (!subscription) return

  await http('/push/unsubscribe', {
    method:'POST',
    body:JSON.stringify({ endpoint: subscription.endpoint }),
  })
  await subscription.unsubscribe()
}

export const sendTestPush = () => http<{sent:number;removed:number}>('/push/test', { method:'POST' })
