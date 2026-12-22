// Vercel Blob store "pops-media" (public). Studio's photos and videos are served from this origin.
export const BLOB_HOST = 'fq5idzmokjjcxgrn.public.blob.vercel-storage.com'

export const BLOB_UPLOAD_ROUTE = '/api/blob/upload'

// Caps for uploads from Studio, enforced in the signed upload token (the media field also checks them first)
export const BLOB_UPLOAD_LIMITS = {
  contentTypes: ['image/*', 'video/*'],
  imageMb: 5,
  videoMb: 50
} as const
