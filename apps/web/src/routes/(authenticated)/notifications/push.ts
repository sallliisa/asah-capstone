import { api } from '@/framework/api'

const ownerStorageKey = 'kos-push-owner'

export function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

export async function registerWorker() {
  if (!('serviceWorker' in navigator)) throw new Error('This browser does not support the app service worker.')
  return navigator.serviceWorker.register('/sw.js', { scope: '/' })
}

export async function enablePush() {
  if (!pushSupported()) throw new Error('Perangkat ini tidak mendukung notifikasi.')
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('Izin notifikasi belum diberikan.')
  const result = await api.call('GET', '/notifications/subscription')
  if (!result.publicKey) throw new Error('Layanan notifikasi belum tersedia.')
  const padded = result.publicKey.replace(/-/g, '+').replace(/_/g, '/')
  const applicationServerKey = Uint8Array.from(atob(padded), (value) => value.charCodeAt(0))
  await registerWorker()
  const registration = await navigator.serviceWorker.ready
  const subscription = (await registration.pushManager.getSubscription()) ?? (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey }))
  const keys = subscription.toJSON().keys
  if (!keys?.p256dh || !keys.auth) throw new Error('Pendaftaran notifikasi gagal.')
  const resultOwner = await api.call('POST', '/notifications/subscription', { body: { endpoint: subscription.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } } })
  localStorage.setItem(ownerStorageKey, resultOwner.recipientId)
}

export async function disablePush() {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.getRegistration('/')
  const subscription = await registration?.pushManager.getSubscription()
  if (!subscription) return
  try {
    await api.call('DELETE', '/notifications/subscription', { body: { endpoint: subscription.endpoint } })
  } finally {
    await subscription.unsubscribe()
    localStorage.removeItem(ownerStorageKey)
  }
}

export async function reconcilePushOwner(userId: string) {
  const previousOwner = localStorage.getItem(ownerStorageKey)
  if (previousOwner && previousOwner !== userId) await disablePush()
}
