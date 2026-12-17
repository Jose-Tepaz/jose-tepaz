import { FileDown, MessageSquareText, Sparkles, Wrench } from 'lucide-react'
import Link from 'next/link'
import { deleteResource, setStatus } from '@/app/admin/actions'
import { TYPE_LABEL, type ResourceType } from '@/lib/resources/types'
import ConfirmButton from './ConfirmButton'

export type Row = {
  id: string
  slug: string
  title: string
  type: ResourceType
  published: boolean
  sources: { src: string | null; views: number; actions: number }[]
}

const ICON = { skill: Sparkles, file: FileDown, prompt: MessageSquareText, link: Wrench }
const sum = (list: Row['sources'], key: 'views' | 'actions') => list.reduce((total, s) => total + s[key], 0)

export default function ResourceRows({ rows }: { rows: Row[] }) {
  const all = rows.flatMap((r) => r.sources)
  const stats = [
    ['Recursos', rows.length],
    ['Publicados', rows.filter((r) => r.published).length],
    ['Vistas', sum(all, 'views')],
    ['Acciones', sum(all, 'actions')],
  ] as const

  return (
    <>
      <dl className="ad-stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {rows.length === 0 ? (
        <p className="ad-empty">Todavía no hay recursos. Crea el primero con “Nuevo recurso”.</p>
      ) : (
        <ul className="ad-list">
          {rows.map((r) => {
            const Icon = ICON[r.type]
            return (
              <li key={r.id} className="ad-item">
                <div className="ad-item-main">
                  <span className="ad-icon">
                    <Icon aria-hidden="true" strokeWidth={1.6} />
                  </span>
                  <div className="ad-item-name">
                    <h2>
                      <Link href={`/admin/${r.id}`}>{r.title}</Link>
                    </h2>
                    <p>
                      {TYPE_LABEL[r.type]} · /recursos/{r.slug}
                    </p>
                  </div>
                  <span className={r.published ? 'ad-pill ad-pill--on' : 'ad-pill'}>{r.published ? 'Publicado' : 'Borrador'}</span>
                  <p className="ad-num">
                    <b>{sum(r.sources, 'views')}</b> vistas
                  </p>
                  <p className="ad-num">
                    <b>{sum(r.sources, 'actions')}</b> acciones
                  </p>
                </div>

                <div className="ad-item-foot">
                  {r.sources.length > 0 ? (
                    <details>
                      <summary>Ver por video (src)</summary>
                      <table>
                        <thead>
                          <tr>
                            <th>src</th>
                            <th>Vistas</th>
                            <th>Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {r.sources.map((s) => (
                            <tr key={s.src ?? ''}>
                              <td>{s.src ?? 'sin src'}</td>
                              <td>{s.views}</td>
                              <td>{s.actions}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </details>
                  ) : (
                    <span className="ad-meta">Sin visitas todavía</span>
                  )}
                  <div className="ad-item-actions">
                    <Link className="ad-mini" href={`/admin/${r.id}`}>
                      Editar
                    </Link>
                    {r.published && (
                      <a className="ad-mini" href={`/recursos/${r.slug}`} target="_blank" rel="noopener">
                        Ver ↗
                      </a>
                    )}
                    <form action={setStatus}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value={r.published ? 'draft' : 'published'} />
                      <button className="ad-mini">{r.published ? 'Despublicar' : 'Publicar'}</button>
                    </form>
                    <form action={deleteResource}>
                      <input type="hidden" name="id" value={r.id} />
                      <ConfirmButton message={`¿Borrar "${r.title}" y sus métricas? No se puede deshacer.`}>Borrar</ConfirmButton>
                    </form>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
