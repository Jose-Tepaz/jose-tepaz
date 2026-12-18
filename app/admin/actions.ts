'use server'

import { and, eq, ne } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { checkPassword, createSession, destroySession, requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'
import { resources } from '@/lib/db/schema'
import { isCoverIcon } from '@/components/recursos/icons'
import { MAX_SLUG, cleanBody, RESOURCE_TYPES, slugify, type ResourceType } from '@/lib/resources/types'

export type FormState = { error?: string }

// freno sencillo contra intentos a la fuerza (por instancia del servidor)
let fails = 0
let blockedUntil = 0

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (Date.now() < blockedUntil) return { error: 'Demasiados intentos. Espera un minuto.' }
  if (!checkPassword(String(form.get('password') ?? ''))) {
    await new Promise((r) => setTimeout(r, 600))
    if (++fails >= 5) {
      fails = 0
      blockedUntil = Date.now() + 60_000
    }
    return { error: 'Contraseña incorrecta.' }
  }
  fails = 0
  await createSession()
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
