'use client'

import { useCallback, useMemo, useState } from 'react'
import { takeStudioPageDown, type PublishStudioPageResult } from '@/lib/actions/page/publishStudioPage'
import { blockingProblems, sameDocument, type PageDocument } from '@/lib/studio/document'
import type { TakeDown } from '@/lib/studio/publishing'
import type { ToastMessage } from '../Notices'
import type { PublishLabel } from './PublishButton'

export type Confirming = 'offline' | null

interface Options {
  slug: string
  path: string
  doc: PageDocument
  /** What visitors see now, while the page is live in Studio. */
  published: PageDocument | null
  /** One of the site's own pages (not made in Studio), which is already in its menus. */
  builtIn: boolean
  takeDown: TakeDown
  /** From useAutosave: null once saving has stopped over a conflict, which the editor already shows. */
  publish: () => Promise<{ result: PublishStudioPageResult | null; doc: PageDocument } | null>
  notify: (toast: ToastMessage) => void
  /** After a publish, and a take-down, by hand (each clears that part of the page's schedule). */
  onPublished?: () => void
  onTakenOffline?: () => void
}

/** The page's live state and the steps that change it: publishing (after checking it's finished) and taking it offline. */
export function usePublishing({ slug, path, doc, published: initialPublished, builtIn, takeDown, publish, notify, onPublished, onTakenOffline }: Options) {
  const [published, setPublished] = useState(initialPublished)
  const [checking, setChecking] = useState(false)
  const [confirming, setConfirming] = useState<Confirming>(null)
  const [busy, setBusy] = useState(false)
  // bumped on every publish, so the History panel can load the new version
  const [publishes, setPublishes] = useState(0)
  // a page made in Studio has just gone live: offer to add it to a menu
  const [offerMenu, setOfferMenu] = useState(false)
  const closeMenuOffer = useCallback(() => setOfferMenu(false), [])

  const live = !!published
  const unchanged = useMemo(() => sameDocument(doc, published), [doc, published])
  const label: PublishLabel = !live ? 'Publish' : unchanged ? 'Published' : 'Update'
  // worked out from the page as it is now, so each fix crosses itself off the list
  const problems = useMemo(() => (checking ? blockingProblems(doc) : []), [checking, doc])

  const go = async () => {
    setConfirming(null)
    setBusy(true)
    const sent = await publish()
    setBusy(false)
    if (!sent) return
    const { result } = sent
    if (result?.success) {
      setChecking(false)
      setPublished(sent.doc)
      setPublishes((n) => n + 1)
      onPublished?.()
      notify({ message: live ? 'Updated. Visitors see the changes now.' : 'Published. Visitors can see the page now.', href: path })
      if (!live && !builtIn) setOfferMenu(true)
    } else if (result?.success === false && result.problems?.length) {
      setChecking(true)
    } else if (!(result?.success === false && result.conflict)) {
      notify({ message: (result?.success === false && result.error) || 'The page couldn’t be published. Check your connection and try again.' })
    }
  }

  const requestPublish = () => {
    if (blockingProblems(doc).length) return setChecking(true)
    setChecking(false)
    void go()
  }

  const takeOffline = async () => {
    setConfirming(null)
    setBusy(true)
    const result = await takeStudioPageDown(slug).catch(() => null)
    setBusy(false)
    if (!result?.success) {
      return notify({ message: (result?.success === false && result.error) || 'The page couldn’t be changed. Check your connection and try again.' })
    }
    setPublished(null)
    onTakenOffline?.()
    notify({ message: `Taken offline. Visitors now see ${takeDown.offlineShows} at ${path}.` })
  }

  return {
    live,
    label,
    busy,
    publishes,
    problems,
    closeProblems: () => setChecking(false),
    confirming,
    cancel: () => setConfirming(null),
    requestPublish,
    offerMenu,
    closeMenuOffer,
    confirm: () => confirming && takeOffline(),
    menu: {
      liveHref: live ? path : null,
      onTakeOffline: takeDown.offline && live ? () => setConfirming('offline') : null
    }
  }
}
