'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Image as Img, Info } from 'lucide-react'
import type { PhotoGalleryImage } from '@prisma/client'
import uploadFileToFirebase from '@/app/utils/firebase.upload'
import { createGalleryPhoto } from '@/app/lib/actions/photo-gallery-image/createGalleryPhoto'
import useSoundEffect from '@/app/lib/hooks/useSoundEffect'
import { PhotoCard } from './_components/PhotoCard'
import { UploadZone } from './_components/UploadZone'

export default function GalleryClient({ photos: initialPhotos }: { photos: PhotoGalleryImage[] }) {
  const [photos, setPhotos] = useState(initialPhotos)
  const [error, setError] = useState<string | null>(null)
  const { play: savedSE } = useSoundEffect('/mp3/se-1.mp3', true)

  async function handleUpload(file: File, onProgress: (pct: number) => void) {
    setError(null)

    const imageUrl = await uploadFileToFirebase(file, onProgress, 'image').catch(() => null)

    if (!imageUrl) {
      setError('That photo could not be uploaded. Check your connection and try again.')
      return
    }

    const result = await createGalleryPhoto({ imageUrl, imageFilename: file.name })

    if (!result.success || !result.data) {
      setError(result.error ?? 'The photo uploaded but could not be saved. Please try again.')
      return
    }

    savedSE()
    setPhotos((prev) => [result.data!, ...prev])
  }

  function handleDeleted(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="flex flex-col h-full min-h-125 bg-neutral-200 text-sm">
      <div className="shrink-0 bg-white border-b border-neutral-300">
        <div className="px-6 py-4">
          <h1 className="text-lg font-semibold text-neutral-900">Gallery</h1>
          <p className="text-neutral-600 mt-0.5">
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
          </p>
        </div>

        <p className="flex items-start gap-2 px-6 py-2.5 border-t border-neutral-200 bg-neutral-50 text-neutral-600 leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-neutral-400" aria-hidden="true" />
          <span>
            Photos added here show on the public Media page straight away. The images on the home page are separate, so email
            Sqysh to change those.
          </span>
        </p>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 px-6 py-2.5 border-t border-red-200 bg-red-50 text-red-800 leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4 760:p-6">
        <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 760:gap-4">
          <UploadZone onUpload={handleUpload} onError={setError} />

          <AnimatePresence>
            {photos.map((photo, i) => (
              <PhotoCard key={photo.id} photo={photo} index={i} onDeleted={handleDeleted} onError={setError} />
            ))}
          </AnimatePresence>
        </motion.div>

        {photos.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <Img className="w-8 h-8 text-neutral-300" aria-hidden="true" />
            <p className="text-neutral-600">No photos yet. Add the first one above.</p>
          </div>
        )}
      </div>
    </div>
  )
}
