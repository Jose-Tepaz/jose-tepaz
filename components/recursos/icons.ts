import { BookOpen, Bot, Brain, ChartBar, Code, Database, FileText, Film, Link2, Mail, MessageSquareText, Sparkles, Wand2, Workflow, Wrench, Zap, type LucideIcon } from 'lucide-react'

/**
 * Iconos que se pueden elegir como portada de un recurso. La portada se guarda como «icon:<nombre>»
 * en el mismo campo que una imagen subida, así no hace falta tocar la base de datos.
 */
export const COVER_ICONS: Record<string, { label: string; Icon: LucideIcon }> = {
  sparkles: { label: 'Chispas', Icon: Sparkles },
  wand: { label: 'Varita', Icon: Wand2 },
  zap: { label: 'Rayo', Icon: Zap },
  bot: { label: 'Robot', Icon: Bot },
  brain: { label: 'Cerebro', Icon: Brain },
  code: { label: 'Código', Icon: Code },
  workflow: { label: 'Flujo', Icon: Workflow },
  database: { label: 'Datos', Icon: Database },
  chart: { label: 'Gráfica', Icon: ChartBar },
  mail: { label: 'Correo', Icon: Mail },
  message: { label: 'Mensaje', Icon: MessageSquareText },
  film: { label: 'Video', Icon: Film },
  book: { label: 'Guía', Icon: BookOpen },
  file: { label: 'Documento', Icon: FileText },
  link: { label: 'Enlace', Icon: Link2 },
  wrench: { label: 'Herramienta', Icon: Wrench },
}

export const iconCover = (name: string) => `icon:${name}`

/** Si la portada es un icono elegido (icon:<nombre>) devuelve su componente; si es una imagen o no hay, null. */
export function coverIcon(cover: string | null | undefined): LucideIcon | null {
  if (!cover?.startsWith('icon:')) return null
  return COVER_ICONS[cover.slice(5)]?.Icon ?? null
}

export const isCoverIcon = (cover: string) => cover.startsWith('icon:') && cover.slice(5) in COVER_ICONS
