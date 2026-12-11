'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Loader2, Trash2 } from 'lucide-react'
import type { PhotoGalleryImage } from '@prisma/client'
import { deleteGalleryPhoto } from '@/app/lib/actions/super/deleteGalleryPhoto'
import Picture from '@/components/common/Picture'
import useSoundEffect from '@/app/lib/hooks/useSoundEffect'
import { formatDate } from '@/app/lib/utils/date.utils'

export function PhotoCard({
  photo,
  index,
  onDeleted,
  onError
}: {
  photo: PhotoGalleryImage
  index: number
  onDeleted: (id: string) => void
  onError: (message: string) => void
}) {
  const router = useRouter()
  const { play: deletedSE } = useSoundEffect('/mp3/se-2.mp3', true)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    const result = await deleteGalleryPhoto(photo.id)
    setDeleting(false)

    if (!result.success) {
      setConfirming(false)
      onError(result.error ?? 'That photo could not be deleted. Please try again.')
      return
    }

    deletedSE()
    onDeleted(photo.id)
    router.refresh()
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="border border-neutral-300 bg-white overflow-hidden flex flex-col"
    >
      <Picture
        src={photo.imageUrl}
        alt=""
        width={400}
        height={300}
        // only the first row is worth preloading, the rest can wait for scroll
        priority={index < 5}
        className="w-full h-40 object-cover"
      />

      <div className="px-3 py-2 border-t border-neutral-200 flex items-center justify-between gap-2 shrink-0 min-h-11">
        {confirming ? (
          <>
            <span className="text-neutral-700 truncate">Delete this photo?</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium text-red-700 border border-red-300 hover:bg-red-50 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={deleting}
                className="h-8 px-2.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
              >
                Keep
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="text-neutral-500 truncate">{formatDate(photo.createdAt)}</span>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Delete the photo added ${formatDate(photo.createdAt)}`}
              className="shrink-0 flex items-center justify-center w-8 h-8 text-neutral-400 hover:text-red-700 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  )
}
