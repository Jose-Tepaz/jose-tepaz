'use server'

import { and, desc, eq, gt, lt, ne, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { CODE_MINUTES, authConfigured, codeMatches, createSession, destroySession, hashCode, isAllowed, newCode, normalizeEmail, ownerEmails, requireAdmin, validEmail } from '@/lib/auth'
import { mailConfigured, sendLoginCode } from '@/lib/mail'
import { db } from '@/lib/db'
import { adminCodes, adminUsers, resources } from '@/lib/db/schema'
import { isCoverIcon } from '@/components/recursos/icons'
import { MAX_SLUG, cleanBody, RESOURCE_TYPES, slugify, type ResourceType } from '@/lib/resources/types'

export type FormState = { error?: string }
export type LoginState = { error?: string; step?: 'code'; email?: string }

const MAX_CODES = 3 // códigos que se pueden pedir por correo cada 15 minutos
const MAX_TRIES = 5 // intentos por código

/** Paso 1: se pide el código. Responde igual exista o no el correo, para no revelar quién tiene acceso. */
export async function sendCode(_: LoginState, form: FormData): Promise<LoginState> {
  const email = normalizeEmail(String(form.get('email') ?? ''))
  if (!validEmail(email)) return { error: 'Escribe un correo válido.' }
  if (!authConfigured()) return { error: 'El acceso no está configurado.' }
  if (!mailConfigured()) return { error: 'Falta configurar el envío de correos.' }

  if (await isAllowed(email)) {
    const since = new Date(Date.now() - 15 * 60_000)
    const recent = await db().select({ id: adminCodes.id }).from(adminCodes).where(and(eq(adminCodes.email, email), gt(adminCodes.createdAt, since)))
    if (recent.length < MAX_CODES) {
      const code = newCode()
      const [saved] = await db()
        .insert(adminCodes)
        .values({ email, codeHash: hashCode(email, code), expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000) })
        .returning({ id: adminCodes.id })
      if (!(await sendLoginCode(email, code))) {
        // un envío fallido no debe gastar el límite de códigos
        await db().delete(adminCodes).where(eq(adminCodes.id, saved.id))
        return { error: 'No se pudo enviar el correo. Inténtalo en un momento.' }
      }
    }
  } else {
    await new Promise((r) => setTimeout(r, 500))
  }
  return { step: 'code', email }
}

/** Paso 2: se comprueba el código. */
export async function verifyCode(_: LoginState, form: FormData): Promise<LoginState> {
  const email = normalizeEmail(String(form.get('email') ?? ''))
  const code = String(form.get('code') ?? '').replace(/\D/g, '')
  const wrong = { step: 'code' as const, email, error: 'Código incorrecto o vencido.' }
  if (!validEmail(email) || code.length !== 6) return wrong

  // el intento se cuenta ANTES de comparar y en una sola operación en la base de datos: así peticiones en paralelo
  // no pueden probar más de MAX_TRIES códigos
  const [latest] = await db().select({ id: adminCodes.id }).from(adminCodes).where(eq(adminCodes.email, email)).orderBy(desc(adminCodes.createdAt)).limit(1)
  if (!latest) return wrong
  const [row] = await db()
    .update(adminCodes)
    .set({ attempts: sql`${adminCodes.attempts} + 1` })
    .where(and(eq(adminCodes.id, latest.id), gt(adminCodes.expiresAt, new Date()), lt(adminCodes.attempts, MAX_TRIES)))
    .returning()
  if (!row || !codeMatches(email, code, row.codeHash) || !(await isAllowed(email))) return wrong
  // el código se gasta una sola vez: solo entra quien logra borrarlo
  const used = await db().delete(adminCodes).where(eq(adminCodes.id, row.id)).returning({ id: adminCodes.id })
  if (used.length === 0) return wrong
  await db().delete(adminCodes).where(eq(adminCodes.email, email))
  await createSession(email)
  redirect('/admin')
}

export async function logout() {
  await destroySession()
  redirect('/admin/login')
}

const isHttp = (value: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}
const isStored = (value: string) => value.startsWith('/api/files/') || (value.startsWith('https://') && isHttp(value))

const refresh = () => revalidatePath('/recursos', 'layout')

export async function saveResource(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const get = (name: string) => String(form.get(name) ?? '').trim()

  const id = get('id')
  const type = get('type') as ResourceType
  const title = get('title')
  const summary = get('summary')
  const status = get('status') === 'published' ? 'published' : 'draft'
  if (!RESOURCE_TYPES.includes(type)) return { error: 'Elige un tipo.' }
  if (!title) return { error: 'Falta el título.' }
  if (!summary) return { error: 'Falta el resumen.' }

  const needsFile = type === 'skill' || type === 'file'
  const fileUrl = needsFile ? get('fileUrl') : ''
  const promptText = type === 'prompt' ? String(form.get('promptText') ?? '').trim() : ''
  const externalUrl = type === 'link' ? get('externalUrl') : ''
  const coverImageUrl = get('coverImageUrl')
  if (needsFile && !isStored(fileUrl)) return { error: 'Sube el archivo del recurso.' }
  if (type === 'prompt' && !promptText) return { error: 'Escribe el prompt.' }
  if (type === 'link' && !isHttp(externalUrl)) return { error: 'El enlace debe empezar con https://' }
  if (coverImageUrl && !isCoverIcon(coverImageUrl) && !isStored(coverImageUrl)) return { error: 'La portada no es válida.' }

  // slug: si se deja vacío sale del título (y se le agrega un número si ya existe)
  const typed = slugify(get('slug'), MAX_SLUG)
  const taken = async (slug: string) =>
    (await db().select({ id: resources.id }).from(resources).where(id ? and(eq(resources.slug, slug), ne(resources.id, id)) : eq(resources.slug, slug)).limit(1)).length > 0
  let slug = typed || slugify(title)
  if (!slug) return { error: 'Escribe un slug con letras o números.' }
  if (await taken(slug)) {
    if (typed) return { error: `El slug "${slug}" ya lo usa otro recurso.` }
    const base = slug
    for (let n = 2; await taken(slug); n++) slug = `${base}-${n}`
  }

  const current = id ? (await db().select({ publishedAt: resources.publishedAt }).from(resources).where(eq(resources.id, id)).limit(1))[0] : undefined
  if (id && !current) return { error: 'Ese recurso ya no existe.' }

  const values = {
    slug,
    title,
    summary,
    type,
    status,
    bodyMd: cleanBody(String(form.get('bodyMd') ?? '')) || null,
    fileUrl: fileUrl || null,
    promptText: promptText || null,
    externalUrl: externalUrl || null,
    installCommand: type === 'skill' ? get('installCommand') || null : null,
    coverImageUrl: coverImageUrl || null,
    tags: get('tags').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12),
    publishedAt: current?.publishedAt ?? (status === 'published' ? new Date() : null),
    updatedAt: new Date(),
  }

  if (id) await db().update(resources).set(values).where(eq(resources.id, id))
  else await db().insert(resources).values(values)

  refresh()
  redirect('/admin')
}

export async function setStatus(form: FormData) {
  await requireAdmin()
  const id = String(form.get('id'))
  const publish = form.get('status') === 'published'
  const [row] = await db().select({ publishedAt: resources.publishedAt }).from(resources).where(eq(resources.id, id)).limit(1)
  if (!row) return
  await db()
    .update(resources)
    .set({ status: publish ? 'published' : 'draft', publishedAt: row.publishedAt ?? (publish ? new Date() : null), updatedAt: new Date() })
    .where(eq(resources.id, id))
  refresh()
  revalidatePath('/admin')
}

export async function deleteResource(form: FormData) {
  await requireAdmin()
  await db().delete(resources).where(eq(resources.id, String(form.get('id'))))
  refresh()
  revalidatePath('/admin')
}

/** Agrega un correo con acceso al panel. */
export async function addAccess(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin()
  const email = normalizeEmail(String(form.get('email') ?? ''))
  if (!validEmail(email)) return { error: 'Escribe un correo válido.' }
  if (await isAllowed(email)) return { error: 'Ese correo ya tiene acceso.' }
  await db().insert(adminUsers).values({ email, addedBy: me }).onConflictDoNothing()
  revalidatePath('/admin/accesos')
  return {}
}

/** Quita el acceso. No se puede quitar a uno mismo ni a los correos de ADMIN_EMAILS. */
export async function removeAccess(form: FormData) {
  const me = await requireAdmin()
  const email = normalizeEmail(String(form.get('email') ?? ''))
  if (email === me || ownerEmails().includes(email)) return
  await db().delete(adminUsers).where(eq(adminUsers.email, email))
  await db().delete(adminCodes).where(eq(adminCodes.email, email))
  revalidatePath('/admin/accesos')
}
