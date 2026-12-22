import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { requireWriter } from '@/lib/auth/guards'
import { BLOB_UPLOAD_LIMITS } from '@/lib/constants/blob.constants'

// Signs short-lived tokens so Studio can upload a photo or video straight from the browser to Vercel Blob.
// Only people who may write in Studio get one, and only for the images and videos folders.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody

  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const gate = await requireWriter()
        if (gate.ok === false) throw new Error(gate.error)
        const kind = pathname.startsWith('videos/') ? 'video' : pathname.startsWith('images/') ? 'image' : null
        if (!kind) throw new Error('You do not have permission to do that.')

        return {
          allowedContentTypes: [`${kind}/*`],
          maximumSizeInBytes: (kind === 'image' ? BLOB_UPLOAD_LIMITS.imageMb : BLOB_UPLOAD_LIMITS.videoMb) * 1024 * 1024,
          // each upload gets its own name, so replacing a photo never overwrites one that's still shown
          addRandomSuffix: true
        }
      }
    })
    return Response.json(json)
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 })
  }
}
