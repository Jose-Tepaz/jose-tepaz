import 'server-only'
import path from 'node:path'

/** Carpeta de archivos SOLO para local (sin BLOB_READ_WRITE_TOKEN). En Vercel los archivos van a Blob. */
export const UPLOAD_DIR = path.join(process.cwd(), '.data', 'uploads')

export const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export const safeFileName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^[.-]+/, '')
    .slice(-80) || 'archivo'
