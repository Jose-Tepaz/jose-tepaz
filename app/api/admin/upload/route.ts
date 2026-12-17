import { createWriteStream } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { isAdmin } from '@/lib/auth'
import { UPLOAD_DIR, safeFileName, useBlob } from '@/lib/storage'

// Subida SOLO para local (sin Vercel Blob). Se escribe en streaming, así que no hay límite de 4.5 MB.
export async function PUT(request: Request) {
  if (!(await isAdmin())) return new Response('No autorizado', { status: 401 })
  if (useBlob() || process.env.VERCEL) return new Response('Aquí las subidas van por Vercel Blob (falta BLOB_READ_WRITE_TOKEN)', { status: 400 })
  if (!request.body) return new Response('Archivo vacío', { status: 400 })

  const name = `${randomBytes(4).toString('hex')}-${safeFileName(new URL(request.url).searchParams.get('name') ?? '')}`
  const target = path.join(UPLOAD_DIR, name)
  await mkdir(UPLOAD_DIR, { recursive: true })
  try {
    await pipeline(Readable.fromWeb(request.body as import('node:stream/web').ReadableStream), createWriteStream(target))
  } catch {
    await rm(target, { force: true })
    return new Response('Se cortó la subida', { status: 500 })
  }
  return Response.json({ url: `/api/files/${name}` })
}
