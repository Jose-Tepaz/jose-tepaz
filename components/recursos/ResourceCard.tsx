import { ArrowUpRight, FileDown, MessageSquareText, Sparkles, Wrench } from 'lucide-react'
import Link from 'next/link'
import { TYPE_LABEL, type ResourceType } from '@/lib/resources/types'
import { coverIcon } from './icons'

export type ListItem = { slug: string; title: string; summary: string; type: ResourceType; coverImageUrl: string | null }

export const TYPE_ICON = { skill: Sparkles, file: FileDown, prompt: MessageSquareText, link: Wrench }
const ACTION: Record<ResourceType, string> = { skill: 'Descargar skill', file: 'Descargar', prompt: 'Copiar prompt', link: 'Ver herramienta' }

/** Portada del recurso, o el icono de su tipo si no tiene. */
export function Media({ type, coverImageUrl }: { type: ResourceType; coverImageUrl: string | null }) {
  const Icon = coverIcon(coverImageUrl) ?? TYPE_ICON[type]
  const image = coverImageUrl && !coverImageUrl.startsWith('icon:') ? coverImageUrl : null
  return (
    <span className="rc-media">
      {image ? (
        // la imagen subida se pinta de azul con un filtro (no con máscara: así funciona también si está en otro dominio, como Vercel Blob)
        // eslint-disable-next-line @next/next/no-img-element
        <img className="rc-cover" src={image} alt="" loading="lazy" />
      ) : (
        <Icon aria-hidden="true" strokeWidth={1.4} />
      )}
    </span>
  )
}

export default function ResourceCard({ item }: { item: ListItem }) {
  return (
    <li>
      <Link href={`/recursos/${item.slug}`} className="rc-card">
        <Media type={item.type} coverImageUrl={item.coverImageUrl} />
        <span className="rc-card-body">
          <span className="rc-kind mono">{TYPE_LABEL[item.type]}</span>
          <span className="rc-card-title">{item.title}</span>
          <span className="rc-card-summary">{item.summary}</span>
          <span className="rc-card-more">
            {ACTION[item.type]} <ArrowUpRight aria-hidden="true" />
          </span>
        </span>
      </Link>
    </li>
  )
}
