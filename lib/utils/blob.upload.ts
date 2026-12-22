import { upload } from '@vercel/blob/client'
import { BLOB_UPLOAD_ROUTE } from '@/lib/constants/blob.constants'

/**
 * Uploads a video or image file straight from the browser to Vercel Blob.
 * @param {File} file - The file to upload.
 * @param {(progress: number) => void} onProgress - Callback for upload progress (optional).
 * @returns {Promise<string>} - The public URL of the uploaded file.
 */
const uploadFile = async (
  file: File,
  onProgress: (progress: number) => void = () => {},
  type: 'image' | 'video' = 'image'
): Promise<string> => {
  if (!file) {
    throw new Error('No file provided')
  }

  const blob = await upload(`${type}s/${file.name}`, file, {
    access: 'public',
    handleUploadUrl: BLOB_UPLOAD_ROUTE,
    contentType: file.type,
    onUploadProgress: ({ percentage }) => onProgress(percentage)
  })

  return blob.url
}

export default uploadFile
