import { describe, expect, it } from 'vitest'
import { isTrustedPushEndpoint, subscriptionSchema } from '../validators/push.validators.js'

describe('push endpoints', () => {
  it.each(['http://127.0.0.1/private', 'https://127.0.0.1/', 'https://fcm.googleapis.com.evil.example/', 'https://user@fcm.googleapis.com/', 'https://fcm.googleapis.com:444/'])('rejects untrusted destination %s', endpoint => {
    expect(isTrustedPushEndpoint(endpoint)).toBe(false)
  })
  it.each(['https://fcm.googleapis.com/fcm/send/id', 'https://updates.push.services.mozilla.com/wpush/v2/id', 'https://web.push.apple.com/id'])('accepts provider %s', endpoint => {
    expect(subscriptionSchema.safeParse({ endpoint, keys: { p256dh: 'A'.repeat(87), auth: 'A'.repeat(22) } }).success).toBe(true)
  })
})
