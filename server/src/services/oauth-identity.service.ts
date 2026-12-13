import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'
import { prisma } from '../config/prisma.js'

export interface ProviderIdentity { provider: 'google' | 'github' | `firebase:${string}`; subject: string; email: string; name: string }

export async function resolveIdentity(identity: ProviderIdentity) {
  const account = await prisma.oAuthAccount.findUnique({
    where: { provider_providerAccountId: { provider: identity.provider, providerAccountId: identity.subject } },
    include: { user: true },
  })
  if (account) {
    if (account.user.email.toLowerCase() === identity.email.trim().toLowerCase() && !account.user.emailVerifiedAt) {
      return prisma.user.update({ where: { id: account.user.id }, data: { emailVerifiedAt: new Date(), emailVerificationHash: null, emailVerificationExpiresAt: null, emailVerificationSentAt: null } })
    }
    return account.user
  }
  const email = identity.email.trim().toLowerCase()
  // A verified provider email is not permission to take over an existing local account.
  if (await prisma.user.findUnique({ where: { email } })) throw new Error('ACCOUNT_EXISTS')
  const passwordHash = await bcrypt.hash(randomBytes(48).toString('base64url'), 12)
  return prisma.user.create({ data: {
    email, name: identity.name.slice(0, 100), passwordHash, emailVerifiedAt: new Date(),
    settings: { create: {} },
    oauthAccounts: { create: { provider: identity.provider, providerAccountId: identity.subject } },
  } })
}
