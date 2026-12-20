'use client'

import { useCallback, useState } from 'react'
import { getStudioVersion, type StudioVersion } from '@/lib/actions/page/getStudioVersions'
import type { PageDocument } from '@/lib/studio/document'
import type { ToastMessage } from '../Notices'

/** A saved version showing on the page in place of the draft. */
export interface Preview {
  version: StudioVersion
  doc: PageDocument
  dropped: number
}

/**
 * A version from History shown on the page in place of the draft, like
 * Elementor's revisions: look at it, then restore it into the draft (one step
 * Undo takes back) or go back to the draft unchanged.
 */
export function useVersionPreview({ slug, commit, notify }: { slug: string; commit: (doc: PageDocument) => void; notify: (toast: ToastMessage) => void }) {
  const [preview, setPreview] = useState<Preview | null>(null)
  // the version being fetched, for a spinner on its row
  const [opening, setOpening] = useState<string | null>(null)

  const show = async (version: StudioVersion) => {
    setOpening(version.id)
    const result = await getStudioVersion(slug, version.id).catch(() => null)
    setOpening(null)
    if (!result?.success) return notify({ message: (result?.success === false && result.error) || 'This version couldn’t be opened.' })
    setPreview({ version, doc: result.doc, dropped: result.dropped })
  }

  const restore = () => {
    if (!preview) return
    commit(preview.doc)
    setPreview(null)
    notify({ message: 'Version restored to your draft. Visitors see it once you publish.', undo: true })
  }

  // stable, since the editor's handlers depend on it
  const close = useCallback(() => setPreview(null), [])

  return { preview, opening, show, restore, close }
}
