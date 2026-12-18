import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Markdown from 'react-markdown'
import ResourceActions from '@/components/recursos/ResourceActions'
import ResourceCard, { Media } from '@/components/recursos/ResourceCard'
import { getPublished, listPublished } from '@/lib/resources/queries'
import { TYPE_LABEL } from '@/lib/resources/types'

export const revalidate = 86400

export async function generateStaticParams() {
  return (await listPublished()).map((r) => ({ slug: r.slug }))
}

type Props = { params: Promise<{ slug: string }> }

/**
 * Si la descripción trae una sección «### Cómo …» (usarlo, empezar), se separa para mostrarla bajo el botón;
 * el resto se queda como descripción a la izquierda.
 */
function splitHowTo(md: string) {
  const parts = md.split(/^(?=###[ \t])/m)
  const i = parts.findIndex((p) => /^###[ \t]+c[oó]mo\b/i.test(p))
  if (i === -1) return { rest: md, how: null }
  const [head, ...body] = parts[i].split('\n')
  const how = { title: head.replace(/^###[ \t]+/, '').trim(), // las comillas «» se quitan: la palabra se escribe normal
    body: body.join('\n').trim().replace(/«([^»]+)»/g, '$1') }
  return { rest: parts.filter((_, j) => j !== i).join('').trim(), how }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getPublished((await params).slug)
  if (!r) return { title: 'No encontrado' }
  return {
    title: `${r.title} — José Tepáz`,
    description: r.summary,
    openGraph: { title: r.title, description: r.summary, url: `/recursos/${r.slug}`, type: 'article', siteName: 'José Tepáz' },
    twitter: { card: 'summary_large_image', title: r.title, description: r.summary },
  }
}

export default async function ResourcePage({ params }: Props) {
  const resource = await getPublished((await params).slug)
  if (!resource) notFound()
  const { rest, how } = resource.bodyMd ? splitHowTo(resource.bodyMd) : { rest: '', how: null }
  const more = (await listPublished()).filter((r) => r.slug !== resource.slug).slice(0, 3)

  return (
    <div className="rc-detail">
      <Link href="/recursos" className="rc-back">
        ← Todos los recursos
      </Link>

      {/* en el celular el orden es: título, acción y después la explicación */}
      <article className={rest ? 'rc-layout has-body' : 'rc-layout'}>
        <header className="rc-intro">
          <p className="rc-kind mono">{TYPE_LABEL[resource.type]}</p>
          <h1 className="rc-title rc-title--sm">{resource.title}</h1>
          <p className="rc-lead">{resource.summary}</p>
          <ul className="rc-perks">
            <li>Gratis</li>
            <li>Sin registro</li>
            {resource.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </header>

        <section className="rc-panel" aria-label="Obtener el recurso">
          <Media type={resource.type} coverImageUrl={resource.coverImageUrl} />
          <ResourceActions resource={resource} />
          {how && (
            <div className="rc-howto">
              <h3>{how.title}</h3>
              <Markdown>{how.body}</Markdown>
            </div>
          )}
        </section>

        {rest && (
          <div className="rc-md">
            <Markdown>{rest}</Markdown>
          </div>
        )}
      </article>

      {more.length > 0 && (
        <section className="rc-more">
          <h2>Más recursos</h2>
          <ul className="rc-grid">
            {more.map((r) => (
              <ResourceCard key={r.slug} item={r} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
