import Link from 'next/link'
import { logout } from '@/app/admin/actions'

/** Mismo encabezado que la portada (.jn-*), con los enlaces del panel. */
export default function AdminBar() {
  return (
    <header className="jn-header is-visible ad-header">
      <Link className="jn-logo" href="/admin" aria-label="José Tepáz — panel">
        <span className="jn-monogram">JT</span>
        <span className="jn-logotype">
          José Tepáz
          <span>Forward Deployed Engineer</span>
        </span>
      </Link>
      <nav className="jn-nav" aria-label="Panel">
        <Link className="ad-panel-link" href="/admin">
          Panel
        </Link>
        <Link className="ad-panel-link" href="/admin/accesos">
          Accesos
        </Link>
        <form action={logout}>
          <button className="ad-logout">Salir</button>
        </form>
        {/* <a> a propósito: la portada necesita una carga completa para sus animaciones */}
        <a className="jn-contact" href="/recursos" target="_blank" rel="noopener">
          Ver sitio ↗
        </a>
      </nav>
    </header>
  )
}
