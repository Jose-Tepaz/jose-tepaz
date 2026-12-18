// Tipos y ayudas compartidas (también se usan en el navegador: sin nada de servidor aquí)

export const RESOURCE_TYPES = ['skill', 'file', 'prompt', 'link'] as const
export type ResourceType = (typeof RESOURCE_TYPES)[number]

export const TYPE_LABEL: Record<ResourceType, string> = {
  skill: 'Skill de Claude',
  file: 'Archivo',
  prompt: 'Prompt',
  link: 'Herramienta',
}

export const EVENT_KINDS = ['view', 'download', 'copy', 'click'] as const
export type EventKind = (typeof EVENT_KINDS)[number]

type Base = {
  id: string
  slug: string
  title: string
  summary: string
  bodyMd: string | null
  coverImageUrl: string | null
  tags: string[]
  status: 'draft' | 'published'
}

export type Resource = Base &
  (
    | { type: 'skill'; fileUrl: string; installCommand: string | null }
    | { type: 'file'; fileUrl: string }
    | { type: 'prompt'; promptText: string }
    | { type: 'link'; externalUrl: string }
  )

export const MAX_SLUG = 40

export function slugify(text: string, max = 32) {
  const full = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (full.length <= max) return full
  // corta en una palabra completa: el slug se escribe a mano en los DMs
  const cut = full.slice(0, max + 1)
  return cut.slice(0, cut.lastIndexOf('-') > 8 ? cut.lastIndexOf('-') : max).replace(/-+$/, '')
}

export const fileName = (url: string) => decodeURIComponent(url.split('?')[0].split('/').pop() || 'archivo')

/** Quita los títulos «### …» que se quedaron sin texto (la plantilla del formulario trae tres) y los espacios sobrantes. */
export function cleanBody(md: string): string {
  return md
    .split(/^(?=###[ \t])/m)
    .filter((part) => !/^###[ \t]/.test(part) || part.split('\n').slice(1).join('\n').trim() !== '')
    .join('')
    .trim()
}

/**
 * Si la descripción trae una sección «### Cómo …» (usarlo, empezar), se separa para mostrarla bajo el botón;
 * el resto se queda como descripción a la izquierda.
 */
export function splitHowTo(md: string) {
  const parts = md.split(/^(?=###[ \t])/m)
  const i = parts.findIndex((p) => /^###[ \t]+c[oó]mo\b/i.test(p))
  if (i === -1) return { rest: md, how: null }
  const [head, ...body] = parts[i].split('\n')
  const how = { title: head.replace(/^###[ \t]+/, '').trim(), // las comillas «» se quitan: la palabra se escribe normal
    body: body.join('\n').trim().replace(/«([^»]+)»/g, '$1') }
  return { rest: parts.filter((_, j) => j !== i).join('').trim(), how }
}

/** Secciones fijas de la descripción: «Qué es», «Qué hace» y «Cómo usarlo». Lo demás que haya en el texto se conserva en `extra`. */
export type BodyParts = { es: string; hace: string; how: string; howTitle: string; extra: string }

export function parseBody(md: string): BodyParts {
  const out: BodyParts = { es: '', hace: '', how: '', howTitle: 'Cómo usarlo', extra: '' }
  const extra: string[] = []
  for (const part of md.split(/^(?=###[ \t])/m)) {
    const m = part.match(/^###[ \t]+(.*)\n?/)
    const body = (m ? part.slice(m[0].length) : part).trim()
    const title = m?.[1].trim() ?? ''
    if (/^qu[eé] es$/i.test(title) && !out.es) out.es = body
    else if (/^qu[eé] hace$/i.test(title) && !out.hace) out.hace = body
    else if (/^c[oó]mo\b/i.test(title) && !out.how) Object.assign(out, { how: body, howTitle: title })
    else if (part.trim()) extra.push(part.trim())
  }
  out.extra = extra.join('\n\n')
  return out
}

export function composeBody(p: BodyParts): string {
  return [
    p.es.trim() && `### Qué es\n${p.es.trim()}`,
    p.hace.trim() && `### Qué hace\n${p.hace.trim()}`,
    p.extra.trim(),
    p.how.trim() && `### ${p.howTitle}\n${p.how.trim()}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}
