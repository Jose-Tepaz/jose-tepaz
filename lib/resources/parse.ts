import type { resources } from '@/lib/db/schema'
import type { Resource } from './types'

/** Borde de la base de datos: la fila se convierte en una unión discriminada por tipo (o se descarta). */
export function parseResource(row: typeof resources.$inferSelect): Resource | null {
  const base = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    bodyMd: row.bodyMd,
    coverImageUrl: row.coverImageUrl,
    tags: row.tags ?? [],
    status: row.status === 'published' ? ('published' as const) : ('draft' as const),
  }
  switch (row.type) {
    case 'skill':
      return row.fileUrl ? { ...base, type: 'skill', fileUrl: row.fileUrl, installCommand: row.installCommand } : null
    case 'file':
      return row.fileUrl ? { ...base, type: 'file', fileUrl: row.fileUrl } : null
    case 'prompt':
      return row.promptText ? { ...base, type: 'prompt', promptText: row.promptText } : null
    case 'link':
      return row.externalUrl ? { ...base, type: 'link', externalUrl: row.externalUrl } : null
    default:
      return null
  }
}
