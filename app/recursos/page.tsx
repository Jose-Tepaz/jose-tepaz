import type { Metadata } from 'next'
import ResourceList from '@/components/recursos/ResourceList'
import { listPublished } from '@/lib/resources/queries'

export const revalidate = 86400

const description = 'Skills de Claude, prompts, plantillas y herramientas. Gratis y sin registro.'
export const metadata: Metadata = {
  title: 'Recursos gratis — José Tepáz',
  description,
  openGraph: { title: 'Recursos gratis — José Tepáz', description, url: '/recursos', type: 'website' },
}

export default async function Recursos() {
  const items = (await listPublished()).map(({ slug, title, summary, type, coverImageUrl }) => ({ slug, title, summary, type, coverImageUrl }))
  return (
    <div className="rc-library">
      <header className="rc-hero">
        <div>
          <p className="rc-eyebrow mono">Recursos gratis</p>
          <h1 className="rc-title">
            Lo que uso, <span>listo para ti</span>
          </h1>
        </div>
        <p className="rc-lead">{description}</p>
      </header>
      <ResourceList items={items} />
    </div>
  )
}
