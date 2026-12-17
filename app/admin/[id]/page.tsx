import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import AdminBar from '@/components/admin/AdminBar'
import ResourceForm from '@/components/admin/ResourceForm'
import { requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'
import { resources } from '@/lib/db/schema'
import { useBlob } from '@/lib/storage'

export default async function EditResource({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const [r] = await db().select().from(resources).where(eq(resources.id, id)).limit(1)
  if (!r) notFound()
  const initial = {
    id: r.id,
    type: r.type,
    title: r.title,
    slug: r.slug,
    summary: r.summary,
    bodyMd: r.bodyMd ?? '',
    fileUrl: r.fileUrl ?? '',
    promptText: r.promptText ?? '',
    externalUrl: r.externalUrl ?? '',
    installCommand: r.installCommand ?? '',
    coverImageUrl: r.coverImageUrl ?? '',
    tags: r.tags.join(', '),
    status: r.status,
  }
  return (
    <>
      <AdminBar />
      <Link className="ad-back" href="/admin">
        ← Volver a recursos
      </Link>
      <h1>Editar recurso</h1>
      <ResourceForm initial={initial} blob={useBlob()} />
    </>
  )
}
