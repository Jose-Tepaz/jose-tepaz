'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { projects } from '@/lib/site-content'
import { Reveal } from './ui'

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

function ProjectCard({ x, i }: { x: Project; i: number }) {
  return (
    <CardLink url={x.url} className="wg-card">
      <div className="wg-shot">
        <Image src={x.image} alt={`Proyecto ${x.name}`} fill sizes="(min-width: 1181px) 24vw, (min-width: 651px) 34vw, 80vw" className="wg-img" />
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
        {x.url ? (
          <span className="wg-cta">
            Ver sitio <span className="wg-host mono">{host(x.url)}</span>
          </span>
        ) : x.internal ? (
          <span className="wg-cta wg-cta--off">Plataforma interna</span>
        ) : null}
      </div>
    </CardLink>
  )
}

/**
 * Trabajo selecto: slide horizontal de proyectos. Cada tarjeta lleva al sitio real (si tiene enlace).
 * En escritorio hay flechas; en todos los tamaños la tarjeta siguiente asoma para que se note que se desliza.
 */
export default function Work() {
  const track = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  useEffect(() => {
    const el = track.current
    if (!el) return
    const update = () => setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // las flechas avanzan de a dos tarjetas
  const go = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const first = el.querySelector('li')
    const gap = parseFloat(getComputedStyle(el).columnGap) || 16
    const step = first ? first.getBoundingClientRect().width + gap : el.clientWidth * 0.8
    el.scrollBy({ left: dir * step * 2, behavior: 'smooth' })
  }

  return (
    <section id="trabajo" data-theme="dark" data-section="trabajo" className="sec sec-dark work-sec">
      <div className="wrap wc-head">
        <div>
          <p className="eyebrow">(03) Trabajo selecto</p>
          <Reveal as="h2" className="display big wc-title">
            Proyectos que <span className="blue">llegaron a producción</span>
          </Reveal>
          <Reveal as="p" className="lead" delay={0.1}>
            Software real, en producción y usado por personas reales. Toca un proyecto para ver lo que construí.
          </Reveal>
        </div>
        <div className="wc-arrows">
          <button type="button" className="wc-arrow" onClick={() => go(-1)} disabled={edge.start} aria-label="Proyectos anteriores">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <button type="button" className="wc-arrow" onClick={() => go(1)} disabled={edge.end} aria-label="Proyectos siguientes">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      <ul className="wc-track" ref={track} aria-label="Proyectos">
        {projects.map((x, i) => (
          <li key={x.name} className="wc-item">
            <ProjectCard x={x} i={i} />
          </li>
        ))}
      </ul>
    </section>
  )
}
