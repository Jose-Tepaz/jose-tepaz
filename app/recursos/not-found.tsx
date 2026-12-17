import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <h1 className="rc-title rc-title--sm">Ese recurso no está disponible</h1>
      <p className="rc-lead">Puede que el enlace tenga un error o que ya no esté publicado.</p>
      <Link href="/recursos" className="rc-btn">
        Ver todos los recursos
      </Link>
    </>
  )
}
