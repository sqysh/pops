'use client'

import { ConfirmDialog } from '../ConfirmDialog'
import type { Confirming } from './usePublishing'

interface Props {
  confirming: Exclude<Confirming, null>
  title: string
  path: string
  /** One of the site's own pages that can also go offline (it had a switch in Settings). */
  hasSwitch: boolean
  /** What visitors see while it's offline. */
  offlineShows: string
  onConfirm: () => void
  onCancel: () => void
}

/** The question asked before a step visitors will notice. */
export function PublishConfirm({ confirming, title, path, hasSwitch, offlineShows, onConfirm, onCancel }: Props) {
  if (confirming === 'replace') {
    return (
      <ConfirmDialog title={`Replace the live ${title} page?`} confirmLabel="Publish" tone="publish" onConfirm={onConfirm} onCancel={onCancel}>
        <p>Visitors will see this Studio version at {path} straight away, instead of the old page.</p>
        <p>If anything looks wrong, you can switch back to the old page from the arrow beside the green button.</p>
      </ConfirmDialog>
    )
  }
  if (confirming === 'offline') {
    return (
      <ConfirmDialog title={`Take ${title} offline?`} confirmLabel="Take offline" tone="danger" onConfirm={onConfirm} onCancel={onCancel}>
        <p>
          Visitors will see {offlineShows} at {path} until you publish it again{hasSwitch ? ', and links to it in the menu and footer will hide' : ''}.
        </p>
        <p>Your draft stays here.</p>
      </ConfirmDialog>
    )
  }
  return (
    <ConfirmDialog title={`Switch ${title} back to the old page?`} confirmLabel="Switch back" tone="danger" onConfirm={onConfirm} onCancel={onCancel}>
      <p>Visitors will see the page as it was before Studio, with its wording from Page Content.</p>
      {hasSwitch && <p>As before, it only shows while it’s switched on in Settings.</p>}
      <p>This version stays here as a draft, ready to publish again.</p>
    </ConfirmDialog>
  )
}
