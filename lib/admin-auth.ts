import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

export const ADMIN_SESSION_COOKIE = 'ecogis_admin_session'
const SESSION_DURATION_SECONDS = 60 * 60 * 8

export function getAdminConfig() {
  const isDevelopment = process.env.NODE_ENV === 'development'
  const password = process.env.ADMIN_PASSWORD || (isDevelopment ? 'admin123' : undefined)
  const sessionSecret = process.env.ADMIN_SESSION_SECRET || (isDevelopment ? 'ecogis-local-development-session-secret' : undefined)

  if (!password || !sessionSecret) {
    throw new Error('ADMIN_PASSWORD and ADMIN_SESSION_SECRET must be set to enable admin access.')
  }

  return { password, sessionSecret }
}

function sign(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export function createAdminSession(secret: string) {
  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS }),
  ).toString('base64url')

  return `${payload}.${sign(payload, secret)}`
}

export async function isAdminAuthenticated() {
  const { sessionSecret } = getAdminConfig()
  const cookieStore = await cookies()
  const value = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  if (!value) return false

  const [payload, signature, extra] = value.split('.')
  if (!payload || !signature || extra !== undefined) return false

  const expected = Buffer.from(sign(payload, sessionSecret))
  const received = Buffer.from(signature)
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { expiresAt?: unknown }
    return typeof session.expiresAt === 'number' && session.expiresAt > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}
