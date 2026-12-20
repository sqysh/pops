'use client'

import { useEffect, useState } from 'react'
import { getMenuTargets, type MenuTarget } from '@/lib/actions/menus/getMenuTargets'
import { addMenuLink } from '@/lib/actions/menus/saveSiteMenu'
import { ConfirmDialog } from '../ConfirmDialog'
import type { ToastMessage } from '../Notices'

interface Props {
  title: string
  path: string
  onClose: () => void
  notify: (toast: ToastMessage) => void
}

const INPUT = 'h-9 w-full rounded border border-neutral-300 bg-white px-2.5 text-sm text-neutral-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30'

/**
 * "Add it to the menu?" after a new page's first publish, as WordPress
 * offers: a place in the header or the footer, and the link's name. Nothing
 * is asked when a menu already links to the page.
 */
export function AddToMenuDialog({ title, path, onClose, notify }: Props) {
  const [targets, setTargets] = useState<MenuTarget[] | null>(null)
  const [choice, setChoice] = useState(0)
  const [label, setLabel] = useState(title.slice(0, 40))
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let current = true
    getMenuTargets(path)
      .catch(() => null)
      .then((result) => {
        if (!current) return
        // already in a menu, or the menus can't be read: nothing to ask
        if (!result?.success || result.inMenu) onClose()
        else setTargets(result.targets)
      })
    return () => {
      current = false
    }
  }, [path, onClose])

  if (!targets) return null

  const add = async () => {
    setBusy(true)
    const result = await addMenuLink(targets[choice].where, label, path).catch(() => null)
    setBusy(false)
    onClose()
    notify({
      message: result?.success
        ? 'Added to the menu. Change it any time: select the Site header in the editor.'
        : (result?.success === false && result.error) || 'The link couldn’t be added. Select the Site header in the editor to add it there instead.'
    })
  }

  return (
    <ConfirmDialog title="Add it to the menu?" confirmLabel={busy ? 'Adding…' : 'Add to the menu'} cancelLabel="Not now" tone="publish" onConfirm={add} onCancel={onClose}>
      <p>So visitors can find {path}. You can move or rename the link later by selecting the Site header in the editor.</p>
      <label className="grid gap-1 text-xs font-medium text-neutral-700">
        Where
        <select value={choice} onChange={(e) => setChoice(Number(e.target.value))} className={INPUT}>
          {targets.map((t, i) => (
            <option key={i} value={i}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-medium text-neutral-700">
        Name in the menu
        <input value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)} className={INPUT} />
      </label>
    </ConfirmDialog>
  )
}
