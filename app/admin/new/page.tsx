import Link from 'next/link'
import AdminBar from '@/components/admin/AdminBar'
import ResourceForm from '@/components/admin/ResourceForm'
import { requireAdmin } from '@/lib/auth'
import { useBlob } from '@/lib/storage'

export default async function NewResource() {
  await requireAdmin()
  const empty = { id: '', type: 'skill', title: '', slug: '', summary: '', bodyMd: '', fileUrl: '', promptText: '', externalUrl: '', installCommand: '', coverImageUrl: '', tags: '', status: 'draft' }
  return (
    <>
      <AdminBar />
      <Link className="ad-back" href="/admin">
        ← Volver a recursos
      </Link>
      <h1>Nuevo recurso</h1>
      <ResourceForm initial={empty} blob={useBlob()} />
    </>
  )
}
