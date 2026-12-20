'use client'

import { ConfirmDialog } from '../ConfirmDialog'
import type { Confirming } from './usePublishing'

interface Props {
  confirming: Exclude<Confirming, null>
  title: string
  path: string
  /** What visitors see while it's offline. */
  offlineShows: string
  onConfirm: () => void
  onCancel: () => void
}

/** The question asked before a step visitors will notice. */
export function PublishConfirm({ confirming, title, path, offlineShows, onConfirm, onCancel }: Props) {
  if (confirming === 'offline') {
    return (
      <ConfirmDialog title={`Take ${title} offline?`} confirmLabel="Take offline" tone="danger" onConfirm={onConfirm} onCancel={onCancel}>
        <p>
          Visitors will see {offlineShows} at {path} until you publish it again, and links to it in the menu and footer will hide.
        </p>
        <p>Your draft stays here.</p>
      </ConfirmDialog>
    )
  }
  return null
}
