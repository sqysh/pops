'use client'

import { useRef, useState } from 'react'
import { Loader2, Upload } from 'lucide-react'

export const MAX_SIZE_MB = 5

export function UploadZone({
  onUpload,
  onError
}: {
  onUpload: (file: File, onProgress: (pct: number) => void) => Promise<void>
  onError: (message: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)

  async function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      onError('That file is not an image.')
      return
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      onError(`That photo is larger than ${MAX_SIZE_MB}MB. Please choose a smaller one.`)
      return
    }

    setUploading(true)
    setProgress(0)

    await onUpload(file, (pct) => setProgress(Math.round(pct)))

    setUploading(false)
    setProgress(0)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(e) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setDragging(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        const file = e.dataTransfer.files?.[0]
        if (file) handleFile(file)
      }}
      className={`border border-dashed transition-colors ${dragging ? 'border-blaze bg-blaze/5' : 'border-neutral-300 bg-white'}`}
    >
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-full h-full min-h-40 flex flex-col items-center justify-center gap-2 px-3 text-center transition-colors hover:bg-neutral-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset group"
      >
        {uploading ? (
          <>
            <Loader2 className="w-5 h-5 text-blaze animate-spin" aria-hidden="true" />
            <div
              className="w-24 h-1.5 bg-neutral-200 overflow-hidden"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Uploading photo"
            >
              <div className="h-full bg-blaze transition-all" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-neutral-600 tabular-nums">{progress}% uploaded</span>
          </>
        ) : (
          <>
            <Upload className="w-5 h-5 text-neutral-400 group-hover:text-neutral-600 transition-colors" aria-hidden="true" />
            <span className="text-neutral-700">Add a photo</span>
            <span className="text-neutral-500">Drop one here, up to {MAX_SIZE_MB}MB</span>
          </>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) handleFile(f)
        }}
      />
    </div>
  )
}
