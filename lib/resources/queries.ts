import 'server-only'
import { cache } from 'react'
import { and, desc, eq } from 'drizzle-orm'
import { db, hasDb } from '@/lib/db'
import { resources } from '@/lib/db/schema'
import { parseResource } from './parse'
import type { Resource } from './types'

// Las páginas públicas son estáticas/ISR: estas consultas corren al generar o revalidar, no en cada visita.
// Si al compilar no hay base (o está suspendida) el sitio compila igual; en una revalidación el error se
// propaga y Next sigue sirviendo la última versión buena.
const building = () => process.env.NEXT_PHASE === 'phase-production-build'

async function safe<T>(run: () => Promise<T>, fallback: T) {
  if (!hasDb()) return fallback
  try {
    return await run()
  } catch (error) {
    if (building()) return fallback
    throw error
  }
}

export const listPublished = cache(() =>
  safe<Resource[]>(async () => {
    const rows = await db().select().from(resources).where(eq(resources.status, 'published')).orderBy(desc(resources.publishedAt))
    return rows.map(parseResource).filter((r): r is Resource => r !== null)
  }, []),
)

export const getPublished = cache((slug: string) =>
  safe<Resource | null>(async () => {
    const [row] = await db()
      .select()
      .from(resources)
      .where(and(eq(resources.slug, slug), eq(resources.status, 'published')))
      .limit(1)
    return row ? parseResource(row) : null
  }, null),
)
