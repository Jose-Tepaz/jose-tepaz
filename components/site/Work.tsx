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
                <CardLink url={x.url} className="wg-card">
                  <div className="wg-shot">
                    <Image
                      src={x.image}
                      alt={`Proyecto ${x.name}`}
                      fill
                      sizes="(min-width: 1181px) 24vw, 46vw"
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
                    {x.url ? (
                      <span className="wg-cta">
                        Ver sitio <span className="wg-host mono">{host(x.url)}</span>
                      </span>
                    ) : (
                      <span className="wg-cta wg-cta--off">Plataforma interna</span>
                    )}
                  </div>
                </CardLink>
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
                <article key={x.name} className="work-card" style={{ '--i': i } as CSSProperties}>
                  <div className="work-card-shot">
                    <Image src={x.image} alt={`Proyecto ${x.name}`} fill sizes="(max-width: 900px) 90vw, 1px" className="work-card-img" />
                  </div>
                  <h2 className="display work-card-title">{x.name}</h2>
                  <p className="work-meta">{x.category}</p>
                  <p className="work-text">{x.description}</p>
                  <div className="work-actions">
                    <ul className="chips">
                      {x.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    {x.url && (
                      <a className="btn btn-blue work-link" href={x.url} target="_blank" rel="noopener noreferrer">
                        Ver sitio
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
        <ScrollHint show={active < projects.length - 1} />
      </div>
    </section>
  )
}
