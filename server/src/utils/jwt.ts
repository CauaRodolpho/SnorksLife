import jwt from 'jsonwebtoken'
import { createHmac } from 'node:crypto'
import { env } from '../config/env.js'
import type { CookieOptions } from 'express'

export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
}

export interface SessionPayload {
  sub: string
  email: string
  version: string
}

export function passwordSessionVersion(passwordHash: string) {
  return createHmac('sha256', env.JWT_SECRET).update(passwordHash).digest('hex')
}

export function signSession(payload: SessionPayload) {
  return jwt.sign({ ...payload, epoch: env.SESSION_EPOCH }, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '7d', issuer: 'lifetracker-api', audience: 'lifetracker-web' })
}

export function verifySession(token: string) {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'lifetracker-api', audience: 'lifetracker-web' })
  if (typeof payload === 'string' || typeof payload.sub !== 'string' || typeof payload.email !== 'string' || typeof payload.version !== 'string') {
    throw new Error('INVALID_SESSION')
  }
  if (payload.epoch !== env.SESSION_EPOCH) throw new Error('REVOKED_SESSION')
  return payload as SessionPayload
}
