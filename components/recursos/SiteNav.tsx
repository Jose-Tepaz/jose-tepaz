'use client'

import { useEffect, useState } from 'react'
import { CALENDLY, navLinks } from '@/lib/site-content'

/**
 * La misma barra de la portada (encabezado arriba y píldora abajo al hacer scroll), con enlaces que regresan a sus secciones.
 * Son <a> a propósito: la portada necesita una carga completa para sus animaciones.
 */
export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 2)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const sections = navLinks.filter((l) => l.id !== 'contacto')

  return (
    <div className="chrome">
      <header className={`jn-header${scrolled ? '' : ' is-visible'}`} aria-hidden={scrolled} inert={scrolled}>
        <a className="jn-logo" href="/" aria-label="José Tepáz — inicio">
          <span className="jn-monogram">JT</span>
          <span className="jn-logotype">
            José Tepáz
            <span>Forward Deployed Engineer</span>
          </span>
        </a>
        <nav className="jn-nav" aria-label="Principal">
          {sections.map((l) => (
            <a key={l.id} href={`/#${l.id}`}>
              {l.label}
            </a>
          ))}
          <a className="jn-resources" href="/recursos" aria-current="page">
            Recursos
          </a>
          <a className="jn-contact" href="/#contacto">
            Hablemos
          </a>
        </nav>
      </header>

      <nav className={`jn-bottom${scrolled ? ' is-visible' : ''}`} aria-label="Navegación de secciones" aria-hidden={!scrolled} inert={!scrolled}>
        {navLinks.map((l) => (
          <a key={l.id} href={`/#${l.id}`}>
            {l.label}
          </a>
        ))}
        <a href="/recursos" aria-current="page">
          Recursos
        </a>
        <a className="jn-cta" href={CALENDLY} target="_blank" rel="noopener noreferrer" aria-label="Agenda una llamada gratuita">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
            <path d="M8 2.5v4M16 2.5v4M3 10h18" />
          </svg>
          <span className="jn-cta-label">Llamada gratuita</span>
        </a>
      </nav>
    </div>
  )
}
