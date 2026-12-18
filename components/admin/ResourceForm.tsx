'use client'

import Link from 'next/link'
import { startTransition, useActionState, useState } from 'react'
import { saveResource } from '@/app/admin/actions'
import { TYPE_ICON } from '@/components/recursos/ResourceCard'
import { COVER_ICONS, coverIcon, iconCover } from '@/components/recursos/icons'
import { MAX_SLUG, RESOURCE_TYPES, TYPE_LABEL, slugify, type ResourceType } from '@/lib/resources/types'
import FileField from './FileField'

export type FormValues = {
  id: string
  type: string
  title: string
  slug: string
  summary: string
  bodyMd: string
  fileUrl: string
  promptText: string
  externalUrl: string
  installCommand: string
  coverImageUrl: string
  tags: string
  status: string
}

export default function ResourceForm({ initial, blob }: { initial: FormValues; blob: boolean }) {
  const [state, action, pending] = useActionState(saveResource, {})
  // campos controlados: si hay un error al guardar, no se pierde lo escrito
  const [v, setV] = useState(initial)
  const [busy, setBusy] = useState(false)
  // en un recurso nuevo el slug sigue al título hasta que se edite a mano
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id))
  const chosenIcon = coverIcon(v.coverImageUrl)
  const uploaded = v.coverImageUrl && !chosenIcon ? v.coverImageUrl : ''
  const CoverIcon = chosenIcon ?? TYPE_ICON[v.type as ResourceType] ?? TYPE_ICON.file
  const set = (key: keyof FormValues) => (value: string) => setV((old) => ({ ...old, [key]: value }))
  const bind = (key: keyof FormValues) => ({
    name: key,
    value: v[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(key)(e.target.value),
  })

  return (
    <form
      className="ad-form ad-editor"
      onSubmit={(e) => {
        // se envía a mano para que React no vacíe los campos al terminar
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
    >
      <input type="hidden" name="id" value={v.id} />

      <div className="ad-col">
        <fieldset className="ad-card">
          <legend>Información</legend>
          <label>
            Tipo
            <select {...bind('type')}>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Título
            <input
              name="title"
              required
              value={v.title}
              onChange={(e) => setV((old) => ({ ...old, title: e.target.value, slug: slugTouched ? old.slug : slugify(e.target.value) }))}
            />
          </label>
          <label>
            Slug (lo que se escribe en el DM)
            <input
              name="slug"
              maxLength={MAX_SLUG}
              value={v.slug}
              onChange={(e) => {
                setSlugTouched(true)
                set('slug')(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
              }}
            />
            <span className="ad-meta">josetepaz.com/recursos/{v.slug || '…'}</span>
          </label>
          <label>
            Resumen (1 o 2 frases; sale al compartir el enlace)
            <textarea rows={2} required maxLength={300} {...bind('summary')} />
          </label>

        </fieldset>

        <fieldset className="ad-card">
          <legend>Contenido</legend>
          {(v.type === 'skill' || v.type === 'file') && (
            <FileField label={v.type === 'skill' ? 'ZIP de la skill' : 'Archivo'} name="fileUrl" value={v.fileUrl} onChange={set('fileUrl')} onBusy={setBusy} blob={blob} accept={v.type === 'skill' ? '.zip' : undefined} />
          )}
          {v.type === 'skill' && (
            <label>
              Comando de instalación (opcional)
              <textarea rows={2} spellCheck={false} {...bind('installCommand')} />
            </label>
          )}
          {v.type === 'prompt' && (
            <label>
              Prompt completo
              <textarea rows={10} required {...bind('promptText')} />
            </label>
          )}
          {v.type === 'link' && (
            <label>
              Enlace de la herramienta
              <input type="url" required placeholder="https://" {...bind('externalUrl')} />
            </label>
          )}

          <label>
            Qué es y qué hace (Markdown, opcional; se muestra bajo el título)
            <textarea rows={8} {...bind('bodyMd')} />
          </label>
        </fieldset>
      </div>

      <div className="ad-col ad-side">
        <fieldset className="ad-card">
          <legend>Publicación</legend>
          <label>
            Estado
            <select {...bind('status')}>
              <option value="draft">Borrador (no se ve en el sitio)</option>
              <option value="published">Publicado</option>
            </select>
          </label>

          {state.error && (
            <p className="ad-error" role="alert">
              {state.error}
            </p>
          )}
          <div className="ad-actions">
            <button className="ad-btn" disabled={pending || busy}>
              {pending ? 'Guardando…' : busy ? 'Esperando el archivo…' : 'Guardar'}
            </button>
            <Link className="ad-btn ad-btn--ghost" href="/admin">
              Cancelar
            </Link>
          </div>
        </fieldset>

        <fieldset className="ad-card">
          <legend>Extras</legend>
          {/* cómo se ve la portada en el sitio: la imagen actual o, si no hay, el icono del tipo */}
          <div className="ad-cover">
            <span className="ad-cover-media">
              {uploaded ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="ad-cover-icon" src={uploaded} alt="Portada actual" />
              ) : (
                <CoverIcon aria-hidden="true" strokeWidth={1.4} />
              )}
            </span>
            <span className="ad-meta">{uploaded ? 'Portada subida' : chosenIcon ? 'Icono elegido' : 'Sin portada: se muestra el icono del tipo'}</span>
          </div>
          <input type="hidden" name="coverImageUrl" value={v.coverImageUrl} />
          <div className="ad-field">
            <span className="ad-label">Icono (elige uno)</span>
            <div className="ad-icons" role="group" aria-label="Icono del recurso">
              {Object.entries(COVER_ICONS).map(([key, { label, Icon }]) => (
                <button key={key} type="button" title={label} aria-label={label} aria-pressed={v.coverImageUrl === iconCover(key)} onClick={() => set('coverImageUrl')(iconCover(key))}>
                  <Icon aria-hidden="true" strokeWidth={1.5} />
                </button>
              ))}
            </div>
            {chosenIcon && (
              <button type="button" className="ad-link" onClick={() => set('coverImageUrl')('')}>
                Usar el icono del tipo
              </button>
            )}
          </div>
          <FileField label="…o sube tu propia imagen (PNG o SVG)" name="coverUpload" value={uploaded} onChange={set('coverImageUrl')} onBusy={setBusy} blob={blob} accept="image/png,image/jpeg,image/webp,image/svg+xml" />
          <label>
            Etiquetas (separadas por comas)
            <input {...bind('tags')} />
          </label>
        </fieldset>
      </div>
    </form>
  )
}
