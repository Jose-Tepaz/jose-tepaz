import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { isAdmin } from '@/lib/auth'

// Entrega el permiso para subir directo a Vercel Blob. Solo con sesión de administrador.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        if (!(await isAdmin())) throw new Error('No autorizado')
        return { addRandomSuffix: true, maximumSizeInBytes: 200 * 1024 * 1024 }
      },
      onUploadCompleted: async () => {},
    })
    return Response.json(result)
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Error' }, { status: 400 })
  }
}
