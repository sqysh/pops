'use client'

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Video } from 'lucide-react'
import type { ImageValue, ScalarField, VideoValue } from '@/lib/studio/fields'
import uploadFileToFirebase from '@/lib/utils/firebase.upload'
import { Hint, INPUT, Label, SMALL_BUTTON } from './ui'

/* Photo and video fields: upload to the site's Firebase storage, with a description for people who can't see it. */

function useUpload(kind: 'image' | 'video') {
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const limitMb = kind === 'image' ? 5 : 50
  const upload = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith(`${kind}/`)) {
      setError(`That file isn’t ${kind === 'image' ? 'an image' : 'a video'}.`)
      return null
    }
    if (file.size > limitMb * 1024 * 1024) {
      setError(`That file is larger than ${limitMb}MB. Please choose a smaller one.`)
      return null
    }
    setError(null)
    setProgress(0)
    try {
      return await uploadFileToFirebase(file, setProgress, kind)
    } catch {
      setError('The upload didn’t finish. Check your connection and try again.')
      return null
    } finally {
      setProgress(null)
    }
  }
  return { upload, progress, error }
}

function FilePicker({
  kind,
  label,
  onFile,
  busy
}: {
  kind: 'image' | 'video'
  label: string
  onFile: (f: File) => void
  busy: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => input.current?.click()}>
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {label}
      </button>
      <input
        ref={input}
        type="file"
        accept={`${kind}/*`}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onFile(file)
        }}
      />
    </>
  )
}

export function ImageEditor({
  spec,
  value,
  onChange,
  id,
  decorative = false
}: {
  spec: Extract<ScalarField, { kind: 'image' }>
  value: ImageValue
  onChange: (v: ImageValue) => void
  id: string
  /** Only decoration, like a faded backdrop: screen readers skip it, so it needs no description. */
  decorative?: boolean
}) {
  const { upload, progress, error } = useUpload('image')
  const logos = spec.library === 'logos'
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <Label optional={spec.optional}>{spec.label}</Label>
      <div className="flex gap-3">
        <div
          className={`grid grid-cols-1 h-20 w-24 shrink-0 place-items-center overflow-hidden border border-neutral-300 ${logos ? 'bg-white' : 'bg-neutral-100'}`}
        >
          {value.src ? (
            // an uploaded file shown at thumbnail size; next/image would need every upload host configured
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value.src} alt="" className={`h-full w-full ${logos ? 'object-contain p-1' : 'object-cover'}`} />
          ) : (
            <ImagePlus className="h-5 w-5 text-neutral-400" aria-hidden="true" />
          )}
        </div>
        <div className="grid grid-cols-1 min-w-0 flex-1 content-start gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            <FilePicker
              kind="image"
              label={progress !== null ? `Uploading ${Math.round(progress)}%` : value.src ? 'Replace' : 'Upload'}
              busy={progress !== null}
              onFile={async (f) => {
                const src = await upload(f)
                if (src) onChange({ ...value, src })
              }}
            />
            {value.src && (
              <button type="button" className={SMALL_BUTTON} onClick={() => onChange({ src: '', alt: '' })}>
                Remove
              </button>
            )}
          </div>
          {error && <Hint error>{error}</Hint>}
        </div>
      </div>
      {!decorative && (
        <>
          <label htmlFor={`${id}-alt`} className="text-xs text-neutral-600">
            {spec.altLabel ?? 'Description for people who can’t see it'}
          </label>
          <input
            id={`${id}-alt`}
            className={INPUT}
            value={value.alt}
            maxLength={200}
            placeholder={logos ? 'Sponsor name' : 'What’s in the photo?'}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
          />
        </>
      )}
      {spec.hint && <Hint>{spec.hint}</Hint>}
    </div>
  )
}

export function VideoEditor({
  spec,
  value,
  onChange
}: {
  spec: ScalarField
  value: VideoValue
  onChange: (v: VideoValue) => void
  id: string
}) {
  const video = useUpload('video')
  const poster = useUpload('image')
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <Label optional={spec.optional}>{spec.label}</Label>
      <div className="flex gap-3">
        <div className="grid grid-cols-1 h-20 w-24 shrink-0 place-items-center overflow-hidden border border-neutral-300 bg-neutral-100">
          {value.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value.poster} alt="" className="h-full w-full object-cover" />
          ) : (
            <Video className="h-5 w-5 text-neutral-400" aria-hidden="true" />
          )}
        </div>
        <div className="grid grid-cols-1 min-w-0 flex-1 content-start gap-1.5">
          <FilePicker
            kind="video"
            label={
              video.progress !== null ? `Uploading ${Math.round(video.progress)}%` : value.src ? 'Replace video' : 'Upload video'
            }
            busy={video.progress !== null}
            onFile={async (f) => {
              const src = await video.upload(f)
              if (src) onChange({ ...value, src })
            }}
          />
          <FilePicker
            kind="image"
            label={
              poster.progress !== null
                ? `Uploading ${Math.round(poster.progress)}%`
                : value.poster
                  ? 'Replace still'
                  : 'Upload still'
            }
            busy={poster.progress !== null}
            onFile={async (f) => {
              const src = await poster.upload(f)
              if (src) onChange({ ...value, poster: src })
            }}
          />
          {(video.error || poster.error) && <Hint error>{video.error || poster.error}</Hint>}
        </div>
      </div>
      <Hint>{spec.hint ?? 'The still shows while the video loads, and to visitors who pause motion.'}</Hint>
    </div>
  )
}
