import { sql } from 'drizzle-orm'
import { db, hasDb } from '@/lib/db'
import { EVENT_KINDS } from '@/lib/resources/types'

// Conteo anónimo: sin cookies, sin IP, sin datos personales. Siempre responde 204 y nunca bloquea la descarga.
// Ojo: NO se excluyen "Instagram"/"TikTok" a secas, porque así se identifica el navegador interno donde abre el seguidor.
const BOTS = /bot\b|bot\/|crawl|spider|slurp|facebookexternalhit|facebookcatalog|meta-externalagent|^whatsapp\/|linkedinbot|twitterbot|telegrambot|discordbot|slackbot|bytespider|tiktokspider|preview|headlesschrome|curl\/|wget|python-requests/i
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const done = () => new Response(null, { status: 204 })

export async function POST(request: Request) {
  const agent = request.headers.get('user-agent') ?? ''
  if (!hasDb() || !agent || BOTS.test(agent)) return done()
  try {
    const body = JSON.parse((await request.text()).slice(0, 500))
    const { resourceId, kind } = body
    if (typeof resourceId !== 'string' || !UUID.test(resourceId) || !EVENT_KINDS.includes(kind)) return done()
    const src = typeof body.src === 'string' ? body.src.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 64) || null : null
    await db().execute(
      sql`insert into resource_events (resource_id, kind, src)
          select id, ${kind}, ${src} from resources where id = ${resourceId} and status = 'published'`,
    )
  } catch (error) {
    console.error('No se pudo registrar el evento', error)
  }
  return done()
}
