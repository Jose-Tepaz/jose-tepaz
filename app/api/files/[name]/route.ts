import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { UPLOAD_DIR, safeFileName } from '@/lib/storage'

// Sirve los archivos subidos en local. En producción no se usa (los sirve Vercel Blob).
const INLINE: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
}

export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  if (safeFileName(name) !== name) return new Response('No encontrado', { status: 404 })
  try {
    const data = await readFile(path.join(UPLOAD_DIR, name))
    const type = INLINE[path.extname(name).toLowerCase()]
    // cualquier otro tipo (HTML, ZIP…) siempre como descarga, nunca se ejecuta en el sitio.
    // El SVG se muestra, pero con sandbox: aunque lo abran directo, no puede ejecutar scripts
    const download = !type || new URL(request.url).searchParams.has('download')
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': type ?? 'application/octet-stream',
        'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${name}"`,
        'X-Content-Type-Options': 'nosniff',
        ...(type === 'image/svg+xml' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}),
      },
    })
  } catch {
    return new Response('No encontrado', { status: 404 })
  }
}
