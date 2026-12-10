'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import { projects } from '@/lib/site-content'
import { Reveal, ScrollHint, useStickyProgress } from './ui'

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
 * Tarjeta de proyecto. El MISMO diseño se usa en el slide de escritorio (toda la tarjeta es un enlace) y en la pila móvil (ahí solo el
 * botón es el enlace, para no abrir un sitio por error al tocar el borde de una tarjeta cubierta).
 * Todas llevan el botón "Ver sitio"; mientras un proyecto no tenga `url` el botón se ve igual pero no abre nada.
 */
function ProjectCard({ x, i, stack = false }: { x: Project; i: number; stack?: boolean }) {
  // "Ver sitio" + el dominio (solo si ya hay enlace; no se inventa ninguno)
  const label = (
    <>
      Ver sitio{x.url && <span className="wg-host mono">{host(x.url)}</span>}
    </>
  )
  const cta =
    x.url && stack ? (
      <a className="wg-cta" href={x.url} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    ) : (
      <span className="wg-cta">{label}</span>
    )

  const inner = (
    <>
      <div className="wg-shot">
        <Image
          src={x.image}
          alt={`Proyecto ${x.name}`}
          fill
          sizes={stack ? '(max-width: 900px) 92vw, 1px' : '(min-width: 1181px) 24vw, 34vw'}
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
 * - Escritorio: slide horizontal con flechas; la tarjeta siguiente asoma (ver .wc-* en site.css).
 * - Móvil/tablet: la sección se queda fija y las tarjetas se apilan, cada una sube tapando a la anterior (ver mobile.css).
 */
export default function Work() {
  // progreso continuo del scroll: solo lo usa la pila de tarjetas del móvil
  const { ref, active, progress } = useStickyProgress(projects.length, true)
  // posición de la pila (0 a n-1), igual que en "Mi proceso"; la tarjeta "actual" es la que ya subió más de la mitad
  // Un solo gesto de scroll = una tarjeta: el objetivo es un número entero (la tarjeta que corresponde al scroll) y la pila
  // se desliza suavemente hacia él (animación propia, no pegada al dedo), así no se ve brusco ni se traba.
  const last = projects.length - 1
  const target = Math.min(last, Math.max(0, Math.round(progress * projects.length - 0.5)))
  const [pos, setPos] = useState(target)
  const cur = useRef(target)
  useEffect(() => {
    let raf = 0
    let prev = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(48, now - prev)
      prev = now
      const diff = target - cur.current
      if (Math.abs(diff) < 0.002) {
        cur.current = target
        setPos(target)
        return
      }
      cur.current += diff * (1 - Math.exp(-dt / 170))   // ≈ 0,5 s en llegar
      setPos(cur.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  const mActive = Math.min(projects.length - 1, Math.round(pos))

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
    <section
      id="trabajo"
      data-theme="dark"
      data-section="trabajo"
      ref={ref}
      className="sec sec-dark sticky-sec work-sec"
      style={{ '--n': projects.length, '--step': 55, '--pos': pos } as CSSProperties}
    >
      {/* ---------- Escritorio: slide horizontal ---------- */}
      <div className="work-gallery">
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
