import Link from 'next/link'
import { logout } from '@/app/admin/actions'

/** Barra fija del panel: siempre hay cómo volver al listado, ver el sitio o salir. */
export default function AdminBar() {
  return (
    <header className="ad-bar">
      <Link className="ad-brand" href="/admin">
        <span>JT</span>
        Panel
      </Link>
      <nav aria-label="Panel">
        <Link className="ad-navlink" href="/admin">
          Recursos
        </Link>
        <a className="ad-navlink" href="/recursos" target="_blank" rel="noopener">
          Ver sitio ↗
        </a>
        <form action={logout}>
          <button className="ad-navlink">Salir</button>
        </form>
      </nav>
    </header>
  )
}
