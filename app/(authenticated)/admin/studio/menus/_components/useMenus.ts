'use client'

import { useEffect, useState } from 'react'
import { saveSiteMenu } from '@/lib/actions/menus/saveSiteMenu'
import type { SavedMenu } from '@/lib/actions/menus/getSiteMenus'
import { menuProblems, type FooterMenu, type HeaderMenu, type MenuKey } from '@/lib/studio/menus'

export type Notice = { tone: 'ok' | 'error' | 'conflict'; text: string } | null

interface Options {
  header: HeaderMenu
  footer: FooterMenu
  saved: { header: SavedMenu | null; footer: SavedMenu | null }
}

/**
 * The two menus being edited, what was last saved, and saving: one menu at a
 * time, refused if someone else saved it since this screen loaded. Leaving
 * with changes unsaved asks first.
 */
export function useMenus({ header: initialHeader, footer: initialFooter, saved: initialSaved }: Options) {
  const [header, setHeader] = useState(initialHeader)
  const [footer, setFooter] = useState(initialFooter)
  const [last, setLast] = useState({ header: initialHeader, footer: initialFooter })
  const [saved, setSaved] = useState(initialSaved)
  const [saving, setSaving] = useState<MenuKey | null>(null)
  const [notice, setNotice] = useState<Notice>(null)

  const dirty = {
    header: JSON.stringify(header) !== JSON.stringify(last.header),
    footer: JSON.stringify(footer) !== JSON.stringify(last.footer)
  }
  const anyDirty = dirty.header || dirty.footer

  useEffect(() => {
    if (!anyDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [anyDirty])

  /** Saves one menu; on success, what was saved, for the list of versions. */
  const save = async (key: MenuKey) => {
    const items = key === 'header' ? header : footer
    const problems = menuProblems(key, items)
    if (problems.length) {
      setNotice({ tone: 'error', text: problems.join(' ') })
      return null
    }

    setSaving(key)
    setNotice(null)
    const result = await saveSiteMenu(key, items, saved[key]?.revision ?? 0).catch(() => null)
    setSaving(null)
    if (result?.success) {
      setLast((l) => ({ ...l, [key]: items }))
      setSaved((s) => ({ ...s, [key]: { revision: result.revision, at: result.savedAt, by: result.by } }))
      setNotice({ tone: 'ok', text: `Saved. Visitors see the new ${key === 'header' ? 'menu' : 'footer links'} now.` })
      return { items, at: result.savedAt, by: result.by }
    } else if (result?.success === false && result.conflict) {
      setNotice({ tone: 'conflict', text: `${result.conflict.by ?? 'Someone else'} saved this menu while you were editing, so yours wasn’t saved. Reload to see theirs, then make your changes again.` })
    } else {
      setNotice({ tone: 'error', text: (result?.success === false && result.error) || 'The menu couldn’t be saved. Check your connection and try again.' })
    }
    return null
  }

  const discard = (key: MenuKey) => {
    if (key === 'header') setHeader(last.header)
    else setFooter(last.footer)
    setNotice(null)
  }

  return { header, setHeader, footer, setFooter, saved, dirty, anyDirty, saving, save, discard, notice, setNotice }
}
