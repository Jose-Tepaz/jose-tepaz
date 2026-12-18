import 'server-only'
import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { db, hasDb } from '@/lib/db'
import { adminUsers } from '@/lib/db/schema'

// Acceso con correo y código de un solo uso. Pueden entrar los correos de ADMIN_EMAILS (siempre, no se pueden quitar
// desde el panel) y los que se agreguen en «Accesos». La sesión es una cookie httpOnly firmada que lleva el correo,
// y en cada petición se vuelve a comprobar que ese correo siga con acceso.
const COOKIE = 'jt_admin'
const DAYS = 14
export const CODE_MINUTES = 10

const secret = () => {
  const s = process.env.ADMIN_SESSION_SECRET
  return s && s.length >= 24 ? s : null
}

const sign = (value: string, k: string) => createHmac('sha256', k).update(value).digest('base64url')
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

export const normalizeEmail = (value: string) => value.trim().toLowerCase()
export const validEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export const ownerEmails = () =>
  (process.env.ADMIN_EMAILS ?? '')
    .split(/[\s,;]+/) // comas, punto y coma, espacios o saltos de línea
    .map((e) => normalizeEmail(e.replace(/^["'<]+|["'>]+$/g, '')))
    .filter(validEmail)

export const authConfigured = () => secret() !== null && (ownerEmails().length > 0 || hasDb())

export async function isAllowed(email: string) {
  if (ownerEmails().includes(email)) return true
  if (!hasDb()) return false
  const rows = await db().select({ email: adminUsers.email }).from(adminUsers).where(eq(adminUsers.email, email)).limit(1)
  return rows.length > 0
}

export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0')
export const hashCode = (email: string, code: string) => createHmac('sha256', secret() ?? 'sin-secreto').update(`otp:${email}:${code}`).digest('hex')
export const codeMatches = (email: string, code: string, hash: string) => same(hashCode(email, code), hash)

export async function createSession(email: string) {
  const k = secret()!
  const who = Buffer.from(email).toString('base64url')
  const expires = String(Date.now() + DAYS * 86400_000)
  ;(await cookies()).set(COOKIE, `${who}.${expires}.${sign(`${who}.${expires}`, k)}`, {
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

/** Correo de la sesión abierta, o null si no hay sesión, caducó o ya no tiene acceso. */
export async function currentAdmin(): Promise<string | null> {
  const k = secret()
  const [who, expires, signature] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  if (!k || !who || !expires || !signature || Number(expires) <= Date.now() || !same(signature, sign(`${who}.${expires}`, k))) return null
  const email = Buffer.from(who, 'base64url').toString()
  return (await isAllowed(email)) ? email : null
}

export const isAdmin = async () => (await currentAdmin()) !== null

export async function requireAdmin() {
  const email = await currentAdmin()
  if (!email) redirect('/admin/login')
  return email
}
