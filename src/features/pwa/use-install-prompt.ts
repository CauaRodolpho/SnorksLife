import { useSyncExternalStore } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}
let promptEvent: BeforeInstallPromptEvent | null = null
let installed = false
let initialized = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach(listener => listener())
export function initializeInstallPrompt() {
  if (initialized) return
  initialized = true
  const media = window.matchMedia('(display-mode: standalone)')
  installed = media.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  media.addEventListener('change', () => { installed = media.matches; notify() })
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    promptEvent = event as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => { installed = true; promptEvent = null; notify() })
}
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }
async function install() {
  const event = promptEvent
  if (!event || installed) return false
  promptEvent = null
  notify()
  await event.prompt()
  return (await event.userChoice).outcome === 'accepted'
}
export function useInstallPrompt() {
  const canInstall = useSyncExternalStore(subscribe, () => Boolean(promptEvent) && !installed)
  const isInstalled = useSyncExternalStore(subscribe, () => installed)
  return { canInstall, installed: isInstalled, install }
}
