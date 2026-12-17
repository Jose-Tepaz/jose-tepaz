import Link from 'next/link'
import { desc, sql } from 'drizzle-orm'
import AdminBar from '@/components/admin/AdminBar'
import ResourceRows from '@/components/admin/ResourceRows'
import { requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'
import { resourceEvents, resources } from '@/lib/db/schema'
import { type ResourceType } from '@/lib/resources/types'

export default async function Admin() {
  await requireAdmin()
  const [items, events] = await Promise.all([
    db().select().from(resources).orderBy(desc(resources.createdAt)),
    db()
      .select({
        id: resourceEvents.resourceId,
        src: resourceEvents.src,
        views: sql<number>`count(*) filter (where ${resourceEvents.kind} = 'view')::int`,
        actions: sql<number>`count(*) filter (where ${resourceEvents.kind} <> 'view')::int`,
      })
      .from(resourceEvents)
      .groupBy(resourceEvents.resourceId, resourceEvents.src),
  ])

  const rows = items.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    type: r.type as ResourceType,
    published: r.status === 'published',
    sources: events.filter((e) => e.id === r.id).sort((a, b) => b.views - a.views),
  }))

  return (
    <>
      <AdminBar />
      <div className="ad-head">
        <h1>Recursos</h1>
        <Link className="ad-btn" href="/admin/new">
          + Nuevo recurso
        </Link>
      </div>
      <ResourceRows rows={rows} />
    </>
  )
}
