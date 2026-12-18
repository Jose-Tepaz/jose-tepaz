'use client'

import { useMemo, useState } from 'react'
import { RESOURCE_TYPES, TYPE_LABEL, type ResourceType } from '@/lib/resources/types'
import ResourceCard, { type ListItem } from './ResourceCard'

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function ResourceList({ items }: { items: ListItem[] }) {
  const [type, setType] = useState<ResourceType | 'all'>('all')
  const [query, setQuery] = useState('')
  const [all, setAll] = useState(false) // en móvil solo se ven las 3 primeras hasta pulsar «Ver más»
  const shown = useMemo(
    () => items.filter((i) => (type === 'all' || i.type === type) && plain(i.title).includes(plain(query.trim()))),
    [items, type, query],
  )

  return (
    <>
      <div className="rc-tools">
        <div className="rc-filters" role="group" aria-label="Filtrar por tipo">
          {(['all', ...RESOURCE_TYPES] as const).map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
              {t === 'all' ? 'Todos' : TYPE_LABEL[t]}
            </button>
          ))}
        </div>
        <input className="rc-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por título" aria-label="Buscar por título" />
      </div>

      {shown.length === 0 ? (
        <p className="rc-empty">{items.length === 0 ? 'Pronto habrá recursos aquí.' : 'No hay recursos con ese filtro.'}</p>
      ) : (
        <>
          <ul className="rc-grid" data-collapsed={!all || undefined}>
            {shown.map((i) => (
              <ResourceCard key={i.slug} item={i} />
            ))}
          </ul>
          {shown.length > 3 && (
            <button type="button" className="rc-showmore" aria-expanded={all} onClick={() => setAll((v) => !v)}>
              {all ? 'Ver menos' : `Ver más recursos (${shown.length - 3})`}
            </button>
          )}
        </>
      )}
    </>
  )
}
