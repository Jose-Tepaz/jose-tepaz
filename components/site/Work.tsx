'use client'

import type { CSSProperties, ReactNode } from 'react'
import Image from 'next/image'
import { projects } from '@/lib/site-content'
import { Reveal, ScrollHint, STEP_VH, useStickyProgress } from './ui'

/** "https://www.sitio.com/" -> "sitio.com" */
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

/** Toda la tarjeta es un enlace al sitio real cuando el proyecto tiene `url`; si no, es una tarjeta normal. */
function CardLink({ url, className, children }: { url?: string; className: string; children: ReactNode }) {
  return url ? (
    <a className={className} href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  )
}

type Project = (typeof projects)[number]

/**
 * Tarjeta de proyecto. El MISMO diseño se usa en escritorio (galería, toda la tarjeta es un enlace) y en móvil (pila de tarjetas:
 * ahí solo el botón es el enlace, para no abrir un sitio por error al tocar el borde de una tarjeta cubierta).
 */
function ProjectCard({ x, i, stack = false }: { x: Project; i: number; stack?: boolean }) {
  const cta = x.url ? (
    stack ? (
      <a className="wg-cta" href={x.url} target="_blank" rel="noopener noreferrer">
        Ver sitio <span className="wg-host mono">{host(x.url)}</span>
      </a>
    ) : (
      <span className="wg-cta">
        Ver sitio <span className="wg-host mono">{host(x.url)}</span>
      </span>
    )
  ) : x.internal ? (
    <span className="wg-cta wg-cta--off">Plataforma interna</span>
  ) : null

  const inner = (
    <>
      <div className="wg-shot">
        <Image
          src={x.image}
          alt={`Proyecto ${x.name}`}
          fill
          sizes={stack ? '(max-width: 900px) 92vw, 1px' : '(min-width: 1181px) 24vw, 46vw'}
          className="wg-img"
        />
      </div>
      <div className="wg-body">
        <span className="mono wg-n">
          {String(i + 1).padStart(2, '0')} · {x.category}
        </span>
        <h3 className="wg-name">{x.name}</h3>
        <p className="wg-text">{x.description}</p>
        <ul className="chips">
          {x.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {cta}
      </div>
    </>
  )

  return stack ? (
    <article className="wg-card work-card" style={{ '--i': i } as CSSProperties}>
      {inner}
    </article>
  ) : (
    <CardLink url={x.url} className="wg-card">
      {inner}
    </CardLink>
  )
}

/**
 * Trabajo selecto.
 * - Escritorio: galería con los 4 proyectos a la vista; cada tarjeta lleva al sitio real (ver .wg-* en site.css).
 * - Móvil: la sección se queda fija y las tarjetas se apilan, cada una sube tapando a la anterior (ver mobile.css).
 */
export default function Work() {
  // progreso continuo del scroll: solo lo usa la pila de tarjetas del móvil
  const { ref, active, ready, progress } = useStickyProgress(projects.length, true)
  // posición de la pila (0 a n-1), igual que en "Mi proceso"; la tarjeta "actual" es la que ya subió más de la mitad
  const pos = Math.min(projects.length - 1, Math.max(0, progress * projects.length - 0.5))
  const mActive = Math.min(projects.length - 1, Math.round(pos))

  return (
    <section
      id="trabajo"
      data-theme="dark"
      data-section="trabajo"
      ref={ref}
      className={`sec sec-dark sticky-sec work-sec${ready ? '' : ' no-anim'}`}
      style={{ '--n': projects.length, '--step': STEP_VH, '--pos': pos } as CSSProperties}
    >
      {/* ---------- Escritorio: galería ---------- */}
      <div className="work-gallery">
        <div className="wrap">
          <header className="wg-head">
            <Reveal as="h2" className="display big wg-title">
              Proyectos que <span className="blue">llegaron a producción</span>
            </Reveal>
            <Reveal as="p" className="lead" delay={0.1}>
              Software real, en producción y usado por personas reales. Toca un proyecto para ver lo que construí.
            </Reveal>
          </header>

          <ol className="wg-grid">
            {projects.map((x, i) => (
              <Reveal as="li" key={x.name} delay={i * 0.08} className="wg-item">
                <ProjectCard x={x} i={i} />
              </Reveal>
            ))}
          </ol>
        </div>
      </div>

      {/* ---------- Móvil: tarjetas apiladas ---------- */}
      <div className="sticky-in work-in work-mobile">
        <div className="work-panel">
          <div className="work-grid">
            <div className="work-top">
              <span>(03) Trabajo selecto</span>
              <span className="mono work-count--m">
                {String(mActive + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </span>
            </div>

            <div className="work-stack">
              {projects.map((x, i) => (
                <ProjectCard key={x.name} x={x} i={i} stack />
              ))}
            </div>
          </div>
        </div>
        <ScrollHint show={active < projects.length - 1} />
      </div>
    </section>
  )
}
