'use client'

import { upload } from '@vercel/blob/client'
import { useState } from 'react'
import { fileName } from '@/lib/resources/types'

type Props = { label: string; name: string; value: string; onChange: (url: string) => void; onBusy: (busy: boolean) => void; blob: boolean; accept?: string }

export default function FileField({ label, name, value, onChange, onBusy, blob, accept }: Props) {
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
      <label>
        {label}
        <input type="file" accept={accept} onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} />
      </label>
      <input type="hidden" name={name} value={value} />
      {value && (
        <p className="ad-meta">
          Actual: <a href={value} target="_blank" rel="noopener">{fileName(value)}</a>{' '}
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
