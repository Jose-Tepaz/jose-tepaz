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
