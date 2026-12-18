import Link from 'next/link'
import { asc } from 'drizzle-orm'
import { removeAccess } from '@/app/admin/actions'
import AccessForm from '@/components/admin/AccessForm'
import AdminBar from '@/components/admin/AdminBar'
import ConfirmButton from '@/components/admin/ConfirmButton'
import { ownerEmails, requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'
import { adminUsers } from '@/lib/db/schema'

export default async function Accesos() {
  const me = await requireAdmin()
  const owners = ownerEmails()
  const added = (await db().select().from(adminUsers).orderBy(asc(adminUsers.createdAt))).filter((u) => !owners.includes(u.email))

  return (
    <>
      <AdminBar />
      <Link className="ad-back" href="/admin">
        ← Volver a recursos
      </Link>
      <h1>Accesos</h1>
      <p className="ad-sub">Solo estos correos pueden entrar al panel. Cada vez que entran reciben un código por correo.</p>

      <ul className="ad-access-list">
        {owners.map((email) => (
          <li key={email}>
            <span>{email}</span>
            <span className="ad-meta">{email === me ? 'Tú · principal' : 'Principal'}</span>
          </li>
        ))}
        {added.map((u) => (
          <li key={u.email}>
            <span>{u.email}</span>
            <form action={removeAccess}>
              <input type="hidden" name="email" value={u.email} />
              <ConfirmButton message={`¿Quitar el acceso a ${u.email}?`}>
                Quitar acceso
              </ConfirmButton>
            </form>
          </li>
        ))}
      </ul>

      <AccessForm />
    </>
  )
}
