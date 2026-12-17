'use client'

import { useEffect, useState } from 'react'
import type { Resource } from '@/lib/resources/types'
import { fileName } from '@/lib/resources/types'
import { track } from './track'

const viewed = new Set<string>()

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // navegadores internos de redes sin permiso de portapapeles
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

function CopyButton({ text, label, onCopied, className = 'rc-btn' }: { text: string; label: string; onCopied: () => void; className?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const ok = await copy(text)
        setState(ok ? 'ok' : 'fail')
        if (ok) onCopied()
        window.setTimeout(() => setState('idle'), 2500)
      }}
    >
      <span aria-live="polite">{state === 'ok' ? 'Copiado ✓' : state === 'fail' ? 'Selecciona y copia a mano' : label}</span>
    </button>
  )
}

const downloadUrl = (url: string) => `${url}${url.includes('?') ? '&' : '?'}download=1`

export default function ResourceActions({ resource }: { resource: Resource }) {
  const { id } = resource

  useEffect(() => {
    if (viewed.has(id)) return
    viewed.add(id)
    track(id, 'view')
  }, [id])

  if (resource.type === 'prompt') {
    return (
      <div className="rc-action">
        <CopyButton text={resource.promptText} label="Copiar prompt" onCopied={() => track(id, 'copy')} />
        <pre className="rc-code rc-prompt">{resource.promptText}</pre>
      </div>
    )
  }

  if (resource.type === 'link') {
    return (
      <div className="rc-action">
        <a className="rc-btn" href={resource.externalUrl} target="_blank" rel="noopener noreferrer" onClick={() => track(id, 'click')}>
          Abrir herramienta ↗
        </a>
        <p className="rc-note mono">{new URL(resource.externalUrl).hostname.replace(/^www\./, '')}</p>
      </div>
    )
  }

  const name = fileName(resource.fileUrl)
  return (
    <div className="rc-action">
      <a className="rc-btn" href={downloadUrl(resource.fileUrl)} download onClick={() => track(id, 'download')}>
        {resource.type === 'skill' ? 'Descargar skill (ZIP)' : 'Descargar archivo'}
      </a>
      <p className="rc-note mono">{name}</p>

      {resource.type === 'skill' && resource.installCommand && (
        <div className="rc-install">
          <p className="rc-label">Comando de instalación</p>
          <pre className="rc-code">{resource.installCommand}</pre>
          <CopyButton className="rc-btn rc-btn--ghost" text={resource.installCommand} label="Copiar comando" onCopied={() => track(id, 'copy')} />
        </div>
      )}

      {resource.type === 'file' && /\.(png|jpe?g|webp|gif)$/i.test(name) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="rc-preview" src={resource.fileUrl} alt={`Vista previa de ${resource.title}`} />
      )}
      {resource.type === 'file' && /\.pdf$/i.test(name) && <iframe className="rc-preview rc-preview--pdf" src={resource.fileUrl} title={`Vista previa de ${resource.title}`} />}
    </div>
  )
}
