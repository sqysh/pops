'use client'

import { useCallback, useMemo, useState } from 'react'
import { takeStudioPageDown, type PublishStudioPageResult } from '@/lib/actions/page/publishStudioPage'
import { blockingProblems, sameDocument, type PageDocument } from '@/lib/studio/document'
import type { TakeDown } from '@/lib/studio/publishing'
import type { ToastMessage } from '../Notices'
import type { PublishLabel } from './PublishButton'

export type Confirming = 'replace' | 'offline' | 'oldPage' | null

interface Options {
  slug: string
  path: string
  doc: PageDocument
  /** What visitors see now, while the page is live in Studio. */
  published: PageDocument | null
  /** Whether the page is Studio's, live or offline, rather than the site's old built-in page. */
  inStudio: boolean
  builtIn: boolean
  takeDown: TakeDown
  /** From useAutosave: null once saving has stopped over a conflict, which the editor already shows. */
  publish: () => Promise<{ result: PublishStudioPageResult | null; doc: PageDocument } | null>
  notify: (toast: ToastMessage) => void
}

/**
 * The page's live state and the steps that change it: publishing (after
 * checking it's finished, and asking first when it replaces one of the site's
 * own pages), taking it offline, and switching back to the old page.
 */
export function usePublishing({ slug, path, doc, published: initialPublished, inStudio: initialInStudio, builtIn, takeDown, publish, notify }: Options) {
  const [published, setPublished] = useState(initialPublished)
  const [inStudio, setInStudio] = useState(initialInStudio)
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
      setInStudio(true)
      setPublishes((n) => n + 1)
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
    if (builtIn && !inStudio) return setConfirming('replace')
    void go()
  }

  const takeDownNow = async (how: 'offline' | 'oldPage') => {
    setConfirming(null)
    setBusy(true)
    const result = await takeStudioPageDown(slug, how).catch(() => null)
    setBusy(false)
    if (!result?.success) {
      return notify({ message: (result?.success === false && result.error) || 'The page couldn’t be changed. Check your connection and try again.' })
    }
    setPublished(null)
    if (how === 'oldPage') setInStudio(false)
    notify({ message: how === 'offline' ? `Taken offline. Visitors now see ${takeDown.offlineShows} at ${path}.` : 'Switched back. Visitors see the old page again.' })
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
    confirm: () => (confirming === 'replace' ? go() : confirming && takeDownNow(confirming)),
    menu: {
      liveHref: live ? path : null,
      onTakeOffline: takeDown.offline && live ? () => setConfirming('offline') : null,
      onSwitchBack: takeDown.oldPage && inStudio ? () => setConfirming('oldPage') : null
    }
  }
}
