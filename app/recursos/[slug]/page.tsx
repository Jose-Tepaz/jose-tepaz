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

/** Parte la descripción (Markdown) en secciones por cada «### Título»; lo que va antes del primero queda sin título. */
function splitSections(md: string) {
  const sections: { title: string | null; body: string }[] = []
  for (const part of md.split(/^###[ \t]+/m)) {
    if (!part.trim()) continue
    if (sections.length === 0 && !md.trimStart().startsWith('###')) {
      sections.push({ title: null, body: part.trim() })
      continue
    }
    const [title, ...rest] = part.split('\n')
    sections.push({ title: title.trim(), body: rest.join('\n').trim() })
  }
  return sections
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
  const sections = resource.bodyMd ? splitSections(resource.bodyMd) : []
  const more = (await listPublished()).filter((r) => r.slug !== resource.slug).slice(0, 3)

  return (
    <div className="rc-detail">
      <Link href="/recursos" className="rc-back">
        ← Todos los recursos
      </Link>

      {/* en el celular el orden es: título, acción y después la explicación */}
      <article className={'rc-layout'}>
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
          {sections.length > 0 && (
            <div className="rc-md rc-body">
              {sections.map((sec, i) => (
                <section key={i}>
                  {sec.title && <h3>{sec.title}</h3>}
                  <Markdown>{sec.body}</Markdown>
                </section>
              ))}
            </div>
          )}
        </section>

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
