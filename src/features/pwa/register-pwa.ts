import { initializeInstallPrompt } from './use-install-prompt'

export let pwaRegistration: ServiceWorkerRegistration | undefined

export function registerPwa() {
  initializeInstallPrompt()
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const register = () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(registration => {
      pwaRegistration = registration
      const notify = () => {
        if (registration.waiting && navigator.serviceWorker.controller) window.dispatchEvent(new Event('lifetracker:pwa-update'))
      }
      notify()
      registration.addEventListener('updatefound', () => registration.installing?.addEventListener('statechange', notify))
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void registration.update().catch(() => undefined)
      })
    }).catch((error) => {
      console.error('Falha ao registrar Service Worker:', error)
    })
  }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
