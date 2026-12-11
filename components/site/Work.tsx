'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import { projects } from '@/lib/site-content'
import { Reveal, ScrollHint, useStickyProgress } from './ui'

/** "https://www.sitio.com/" -> "sitio.com" */
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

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
    x.url ? (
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
          loading={stack ? 'eager' : undefined}   /* en el móvil todas se cargan desde el inicio: así no se traba al aparecer cada tarjeta */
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

  // La tarjeta ya no es un enlace: solo el botón "Ver sitio" abre el sitio (así arrastrar el slide nunca abre nada por error)
  return (
    <article className={stack ? 'wg-card work-card' : 'wg-card'} style={stack ? ({ '--i': i } as CSSProperties) : undefined}>
      {inner}
    </article>
  )
}

/**
 * Trabajo selecto.
 * - Escritorio: slide horizontal con flechas; la tarjeta siguiente asoma (ver .wc-* en site.css).
 * - Móvil/tablet: la sección se queda fija y las tarjetas se apilan, cada una sube tapando a la anterior (ver mobile.css).
 */
export default function Work() {
  // Contador (01/07): solo cambia al pasar de una tarjeta a otra.
  const { ref } = useStickyProgress(projects.length, false)
  const [mActive, setMActive] = useState(0)
  // La posición de la pila (--pos) se escribe DIRECTO en el CSS en cada frame de scroll, sin pasar por React (así no se traba al subir).
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const n = projects.length
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0
      // igual que "Mi proceso": la pila sigue el scroll de forma continua (una tarjeta cada tramo)
      // la animación no arranca hasta que la sección ya está fija y centrada: los primeros ~0,85 de un tramo solo la asientan
      const pos = Math.min(n - 1, Math.max(0, p * n - 0.85))
      el.style.setProperty('--pos', String(pos))
      setMActive(Math.round(pos))   // solo re-dibuja cuando cambia de tarjeta
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

  // posición (scrollLeft) donde cada tarjeta queda alineada con el borde izquierdo
  const lefts = () => {
    const el = track.current
    if (!el) return []
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0
    const base = el.getBoundingClientRect().left
    return Array.from(el.querySelectorAll(':scope > li')).map((li) => li.getBoundingClientRect().left - base + el.scrollLeft - pad)
  }
  const nearest = () => {
    const el = track.current
    const l = lefts()
    let k = 0
    l.forEach((x, n) => {
      if (Math.abs(x - (el?.scrollLeft ?? 0)) < Math.abs(l[k] - (el?.scrollLeft ?? 0))) k = n
    })
    return k
  }
  const anim = useRef(0)
  const goTo = (k: number) => {
    const el = track.current
    const l = lefts()
    if (!el || !l.length) return
    const max = el.scrollWidth - el.clientWidth
    const to = Math.min(max, Math.max(0, l[Math.min(l.length - 1, Math.max(0, k))]))
    // animación propia (suave y algo lenta): con el ajuste automático (scroll-snap) activo el navegador la cortaría
    cancelAnimationFrame(anim.current)
    const from = el.scrollLeft
    const dist = to - from
    if (Math.abs(dist) < 2) return
    const dur = Math.min(1100, 600 + Math.abs(dist) * 0.25)
    const t0 = performance.now()
    el.classList.add('is-anim')
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur)
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2   // easeInOutCubic
      el.scrollLeft = from + dist * e
      if (t < 1) anim.current = requestAnimationFrame(step)
      else el.classList.remove('is-anim')
    }
    anim.current = requestAnimationFrame(step)
  }

  // las flechas avanzan de a una tarjeta
  const lastTouch = useRef(0)   // cuándo hubo la última interacción manual (el avance automático espera un rato)
  const go = (dir: 1 | -1) => {
    lastTouch.current = Date.now()
    goTo(nearest() + dir)
  }

  // Avance automático, de una en una y sin prisa. Se detiene con el cursor encima, al arrastrar, fuera de pantalla o con "reducir movimiento".
  const hover = useRef(false)
  const dragging = useRef(false)
  const visible = useRef(false)
  useEffect(() => {
    const el = track.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = window.setInterval(() => {
      if (reduce || !window.matchMedia('(min-width: 901px)').matches) return
      if (!visible.current || hover.current || dragging.current || Date.now() - lastTouch.current < 6000) return
      const max = el.scrollWidth - el.clientWidth
      if (el.scrollLeft >= max - 4) goTo(0)   // al llegar al final, vuelve al inicio
      else goTo(nearest() + 1)
    }, 4800)
    return () => {
      io.disconnect()
      window.clearInterval(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Arrastrar con el mouse (la "manita"): al soltar, se ajusta a la tarjeta más cercana. En pantallas táctiles se usa el desplazamiento nativo.
  const drag = useRef({ on: false, x: 0, left: 0, start: 0, moved: false })
  const onDown = (e: React.PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !track.current) return
    cancelAnimationFrame(anim.current)
    track.current.classList.remove('is-anim')
    drag.current = { on: true, x: e.clientX, left: track.current.scrollLeft, start: nearest(), moved: false }
    lastTouch.current = Date.now()
  }
  const onMove = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current
    const el = track.current
    if (!d.on || !el) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      dragging.current = true
      el.classList.add('is-drag')
      el.setPointerCapture(e.pointerId)
    }
    if (d.moved) el.scrollLeft = d.left - dx
  }
  const onUp = (e: React.PointerEvent<HTMLUListElement>) => {
    const d = drag.current
    const el = track.current
    if (!d.on || !el) return
    d.on = false
    if (d.moved) {
      el.classList.remove('is-drag')
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
      const dx = e.clientX - d.x
      // un arrastre corto pero decidido avanza (o retrocede) una tarjeta; si no, se ajusta a la más cercana
      goTo(Math.abs(dx) > 60 ? d.start + (dx < 0 ? 1 : -1) : nearest())
      lastTouch.current = Date.now()
      window.setTimeout(() => (dragging.current = false), 50)
    }
  }
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  return (
    <section
      id="trabajo"
      data-theme="dark"
      data-section="trabajo"
      ref={ref}
      className="sec sec-dark sticky-sec work-sec"
      style={{ '--n': projects.length, '--step': 85 } as CSSProperties}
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
              Software real, en producción y usado por personas reales. Pulsa «Ver sitio» para verlo funcionando.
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

        <ul
          className="wc-track"
          ref={track}
          aria-label="Proyectos"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClickCapture={onClickCapture}
          onDragStart={(e) => e.preventDefault()}
          onMouseEnter={() => (hover.current = true)}
          onMouseLeave={() => (hover.current = false)}
        >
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
        <ScrollHint show={mActive < projects.length - 1} />
      </div>
    </section>
  )
}
