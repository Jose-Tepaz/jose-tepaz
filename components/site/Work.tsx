'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { projects } from '@/lib/site-content'
import { Reveal } from './ui'

/** "https://www.sitio.com/" -> "sitio.com" */
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

type Project = (typeof projects)[number]

/**
 * Tarjeta de proyecto. El MISMO diseño se usa en el slide de escritorio (toda la tarjeta es un enlace) y en la pila móvil (ahí solo el
 * botón es el enlace, para no abrir un sitio por error al tocar el borde de una tarjeta cubierta).
 * Todas llevan el botón "Ver sitio"; mientras un proyecto no tenga `url` el botón se ve igual pero no abre nada.
 */
function ProjectCard({ x, i }: { x: Project; i: number }) {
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
          sizes="(min-width: 1181px) 24vw, (min-width: 651px) 46vw, 80vw"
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

  // La tarjeta ya no es un enlace: solo el botón "Ver sitio" abre el sitio (así arrastrar el slide nunca abre nada por error)
  return (
    <article className="wg-card">
      {inner}
    </article>
  )
}

/**
 * Trabajo selecto: carrusel horizontal en todas las pantallas (ver .wc-* en site.css).
 * - Escritorio: tarjetas grandes, arrastre con el mouse y avance automático.
 * - Móvil/tablet: se desliza con el dedo; la siguiente tarjeta asoma por el lado.
 */
export default function Work() {
  const track = useRef<HTMLUListElement>(null)
  const [cur, setCur] = useState(0)   // tarjeta visible (para los puntos de abajo)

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

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setCur(nearest())
    // Si la persona mueve el carrusel por su cuenta (rueda, trackpad o dedo), se detiene mi animación y el avance automático espera:
    // antes los dos peleaban y el movimiento se sentía raro.
    const takeOver = () => {
      lastTouch.current = Date.now()
      cancelAnimationFrame(anim.current)
      el.classList.remove('is-anim')
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('wheel', takeOver, { passive: true })
    el.addEventListener('touchstart', takeOver, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('wheel', takeOver)
      el.removeEventListener('touchstart', takeOver)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lastTouch = useRef(0)   // cuándo hubo la última interacción manual (el avance automático espera un rato)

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
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
      const dx = e.clientX - d.x
      // un arrastre corto pero decidido avanza (o retrocede) una tarjeta; si no, se ajusta a la más cercana.
      // goTo ANTES de quitar "is-drag": así el ajuste automático del navegador nunca se activa a mitad de camino (eso daba el salto raro al soltar).
      goTo(Math.abs(dx) > 60 ? d.start + (dx < 0 ? 1 : -1) : nearest())
      el.classList.remove('is-drag')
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
      className="sec sec-dark work-sec"
    >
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

        <div className="wc-dots" role="tablist" aria-label="Elegir proyecto">
          {projects.map((x, i) => (
            <button
              key={x.name}
              type="button"
              role="tab"
              aria-selected={cur === i}
              aria-label={x.name}
              className={cur === i ? 'is-on' : undefined}
              onClick={() => {
                lastTouch.current = Date.now()
                goTo(i)
              }}
            />
          ))}
        </div>
      </div>

    </section>
  )
}
