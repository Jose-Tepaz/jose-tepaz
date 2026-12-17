import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

// Un solo usuario: contraseña en ADMIN_PASSWORD y sesión firmada en una cookie httpOnly.
const COOKIE = 'jt_admin'
const DAYS = 14

function key() {
  const { ADMIN_SESSION_SECRET: secret, ADMIN_PASSWORD: password } = process.env
  if (!secret || secret.length < 24 || !password || password.length < 12) return null
  // si cambia la contraseña, las sesiones abiertas dejan de valer
  return `${secret}:${createHash('sha256').update(password).digest('hex')}`
}

const sign = (value: string, k: string) => createHmac('sha256', k).update(value).digest('base64url')
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

export const authConfigured = () => key() !== null
export const checkPassword = (value: string) => authConfigured() && same(value, process.env.ADMIN_PASSWORD!)

export async function createSession() {
  const k = key()!
  const expires = String(Date.now() + DAYS * 86400_000)
  ;(await cookies()).set(COOKIE, `${expires}.${sign(expires, k)}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DAYS * 86400,
  })
}

export async function destroySession() {
  ;(await cookies()).delete(COOKIE)
}

export async function isAdmin() {
  const k = key()
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  return Boolean(k && expires && signature && Number(expires) > Date.now() && same(signature, sign(expires, k)))
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login')
}
