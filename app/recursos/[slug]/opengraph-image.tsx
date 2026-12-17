import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'
import { getPublished } from '@/lib/resources/queries'
import { TYPE_LABEL } from '@/lib/resources/types'

export const revalidate = 86400
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Recurso gratis de José Tepáz'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const r = await getPublished((await params).slug)
  if (!r) notFound()
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#0b0e13', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 30 }}>
          <div style={{ display: 'flex', background: '#0080ff', borderRadius: 14, padding: '12px 18px', fontWeight: 700 }}>JT</div>
          <div style={{ display: 'flex' }}>José Tepáz</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', fontSize: 30, color: '#0080ff' }}>{`${TYPE_LABEL[r.type]} gratis`}</div>
          <div style={{ display: 'flex', fontSize: r.title.length > 50 ? 62 : 80, lineHeight: 1.05, letterSpacing: -2 }}>{r.title}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 28, color: 'rgba(255,255,255,.6)' }}>josetepaz.com/recursos · sin registro</div>
      </div>
    ),
    size,
  )
}
