'use client'

import { Bold, Heading3, Italic, Link2, List, ListOrdered } from 'lucide-react'
import { useRef } from 'react'

type Props = { label: string; hint?: string; name: string; value: string; onChange: (value: string) => void; rows?: number }

/** Área de texto en Markdown con botones de formato (títulos, negrita, viñetas…) para no tener que memorizar la sintaxis. */
export default function MarkdownField({ label, hint, name, value, onChange, rows = 8 }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)

  /** Cambia el texto y deja seleccionado lo que se acaba de insertar. */
  const apply = (next: string, from: number, to: number) => {
    onChange(next)
    requestAnimationFrame(() => {
      ref.current?.focus()
      ref.current?.setSelectionRange(from, to)
    })
  }

  const wrap = (before: string, after: string, placeholder: string) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const text = value.slice(s, e) || placeholder
    apply(value.slice(0, s) + before + text + after + value.slice(e), s + before.length, s + before.length + text.length)
  }

  /** Pone (o quita, si todas ya lo tienen) un prefijo al inicio de cada línea seleccionada. */
  const prefixLines = (prefix: (index: number) => string, has: RegExp) => {
    const el = ref.current
    if (!el) return
    const start = value.lastIndexOf('\n', el.selectionStart - 1) + 1
    const endIndex = value.indexOf('\n', el.selectionEnd)
    const end = endIndex === -1 ? value.length : endIndex
    const lines = value.slice(start, end).split('\n')
    const all = lines.every((l) => has.test(l))
    const next = lines.map((l, i) => (all ? l.replace(has, '') : prefix(i) + l.replace(has, ''))).join('\n')
    apply(value.slice(0, start) + next + value.slice(end), start, start + next.length)
  }

  const buttons = [
    { label: 'Título', Icon: Heading3, run: () => prefixLines(() => '### ', /^#{1,6}\s+/) },
    { label: 'Negrita', Icon: Bold, run: () => wrap('**', '**', 'texto') },
    { label: 'Cursiva', Icon: Italic, run: () => wrap('*', '*', 'texto') },
    { label: 'Viñetas', Icon: List, run: () => prefixLines(() => '- ', /^[-*]\s+/) },
    { label: 'Lista numerada', Icon: ListOrdered, run: () => prefixLines((i) => `${i + 1}. `, /^\d+\.\s+/) },
    { label: 'Enlace', Icon: Link2, run: () => wrap('[', '](https://)', 'texto del enlace') },
  ]

  return (
    <div className="ad-field">
      <label htmlFor={`md-${name}`}>{label}</label>
      {hint && <span className="ad-hint">{hint}</span>}
      <div className="ad-md-bar" role="toolbar" aria-label="Formato del texto">
        {buttons.map(({ label: l, Icon, run }) => (
          <button key={l} type="button" title={l} aria-label={l} onClick={run}>
            <Icon aria-hidden="true" strokeWidth={1.8} />
          </button>
        ))}
      </div>
      <textarea id={`md-${name}`} ref={ref} name={name} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
