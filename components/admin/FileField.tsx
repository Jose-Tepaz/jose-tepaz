'use client'

import { upload } from '@vercel/blob/client'
import { useState } from 'react'
import { fileName } from '@/lib/resources/types'

type Props = { label: string; name: string; value: string; onChange: (url: string) => void; onBusy: (busy: boolean) => void; blob: boolean; accept?: string; subtle?: boolean }

export default function FileField({ label, name, value, onChange, onBusy, blob, accept, subtle }: Props) {
  const [status, setStatus] = useState('')

  const send = async (file: File) => {
    setStatus('Subiendo…')
    onBusy(true)
    try {
      if (blob) {
        // directo del navegador a Vercel Blob: sin el límite de 4.5 MB de las funciones
        const result = await upload(file.name, file, {
          access: 'public',
          handleUploadUrl: '/api/admin/blob',
          multipart: true,
          onUploadProgress: (p) => setStatus(`Subiendo… ${Math.round(p.percentage)}%`),
        })
        onChange(result.url)
      } else {
        const res = await fetch(`/api/admin/upload?name=${encodeURIComponent(file.name)}`, { method: 'PUT', body: file })
        if (!res.ok) throw new Error(await res.text())
        onChange((await res.json()).url)
      }
      setStatus('')
    } catch (error) {
      setStatus(`No se pudo subir: ${error instanceof Error ? error.message : 'error'}`)
    } finally {
      onBusy(false)
    }
  }

  return (
    <div className="ad-field">
      <label className={subtle ? 'ad-file ad-file--subtle' : 'ad-file'}>
        <span className="ad-file-title">{label}</span>
        <input className="ad-file-input" type="file" accept={accept} onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} />
        <span className="ad-file-box">
          <span className="ad-file-btn">{value ? 'Cambiar archivo' : 'Elegir archivo'}</span>
          <span className="ad-file-name">{value ? fileName(value) : 'Ningún archivo'}</span>
        </span>
      </label>
      <input type="hidden" name={name} value={value} />
      {value && (
        <p className="ad-meta">
          <a href={value} target="_blank" rel="noopener">Ver archivo</a>
          {' · '}
          <button type="button" className="ad-link" onClick={() => onChange('')}>
            Quitar
          </button>
        </p>
      )}
      {status && (
        <p className="ad-meta" role="status">
          {status}
        </p>
      )}
    </div>
  )
}
