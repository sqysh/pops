'use client'

import { useState } from 'react'
import { Globe, Loader2 } from 'lucide-react'
import { addFooterLink, addHeaderLink, blankLink } from '@/lib/studio/menu-operations'
import { footerMenuSchema, headerMenuSchema, linkLabel, MENU_LIMITS, type FooterMenu, type HeaderMenu, type MenuKey } from '@/lib/studio/menus'
import { formatDateTime } from '@/lib/utils/date.utils'
import { AddLinks } from './AddLinks'
import { FooterEditor } from './FooterEditor'
import { HeaderEditor } from './HeaderEditor'
import { PAGES_LIST } from './LinkBar'
import type { SiteParts } from './loadSiteParts'
import { MenuNotice, WidthNote } from './MenuNotes'
import { SiteWording } from './SiteWording'
import { useMenus } from './useMenus'

const TABS = [
  { key: 'links', label: 'Links' },
  { key: 'wording', label: 'Wording' }
] as const

/**
 * The site header or footer, selected in the editor, like Elementor's header
 * and footer templates: its links (the menu, with the phone menu, or the
 * footer's columns) and the wording around them. They're on every page, so
 * each saves by itself, for the whole site at once. Kept mounted while
 * another block is selected, so unsaved changes wait.
 */
export function SitePanel({ parts, part, onSaved }: { parts: SiteParts; part: MenuKey | null; onSaved: () => void }) {
  const menus = useMenus({ header: parts.header, footer: parts.footer, saved: parts.saved })
  const [tab, setTab] = useState<'links' | 'wording'>('links')
  const [fresh, setFresh] = useState<string | null>(null)
  const [versions, setVersions] = useState(parts.versions)
  const key: MenuKey = part ?? 'header'
  const isHeader = key === 'header'
  const { names, hidden, pages } = parts

  const dropdowns = menus.header.filter((i) => i.children.length > 0 || !i.href)
  const targets = isHeader
    ? [{ value: 'top', label: 'The top row' }, ...dropdowns.map((i) => ({ value: i.id, label: `The “${linkLabel(i, names) || 'unnamed'}” dropdown` }))]
    : menus.footer.map((c) => ({ value: c.id, label: `The “${c.title || 'unnamed'}” column` }))

  const add = (links: { label: string; href: string }[], target: string) => {
    if (!links.length) return
    const made = links.map((l) => blankLink(l.label, l.href))
    if (isHeader) {
      const parent = target === 'top' ? null : target
      const room = parent
        ? MENU_LIMITS.dropdown - (menus.header.find((i) => i.id === parent)?.children.length ?? 0)
        : MENU_LIMITS.topLevel - menus.header.length
      if (made.length > room)
        return menus.setNotice({ tone: 'error', text: `There’s room for ${Math.max(room, 0)} more there. Remove some links first, or add them somewhere else.` })
      menus.setHeader(made.reduce((m, link) => addHeaderLink(m, link, parent), menus.header))
    } else {
      const room = MENU_LIMITS.columnLinks - (menus.footer.find((c) => c.id === target)?.links.length ?? 0)
      if (made.length > room)
        return menus.setNotice({ tone: 'error', text: `A footer column holds ${MENU_LIMITS.columnLinks} links. Remove some first, or add them to another column.` })
      menus.setFooter(made.reduce((m, link) => addFooterLink(m, link, target), menus.footer))
    }
    setFresh(made.at(-1)!.id)
  }

  const save = async () => {
    const done = await menus.save(key)
    if (!done) return
    setVersions((v) => [{ id: `saved-${done.at}`, key, items: done.items, by: done.by, at: done.at }, ...v])
    onSaved()
  }

  const restore = (id: string) => {
    const version = versions.find((v) => v.id === id)
    if (!version) return
    const parsed = (isHeader ? headerMenuSchema : footerMenuSchema).safeParse(version.items)
    if (!parsed.success) return menus.setNotice({ tone: 'error', text: 'That version couldn’t be opened.' })
    if (isHeader) menus.setHeader(parsed.data as HeaderMenu)
    else menus.setFooter(parsed.data as FooterMenu)
    menus.setNotice({ tone: 'ok', text: `Showing the version from ${formatDateTime(version.at)}. Save to put it back on the site, or discard the changes.` })
  }

  const savedInfo = menus.saved[key]
  const status = menus.dirty[key]
    ? 'Unsaved changes'
    : savedInfo
      ? `Saved ${formatDateTime(savedInfo.at)}${savedInfo.by ? ` by ${savedInfo.by}` : ''}`
      : 'As the site has always drawn it'

  return (
    // the site's dark colour scheme would draw this light panel's checkboxes and lists dark
    <div hidden={!part} className="scheme-light">
      <datalist id={PAGES_LIST}>
        {pages.map((p) => (
          <option key={p.path} value={p.path}>
            {p.name}
          </option>
        ))}
      </datalist>

      <p className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs leading-relaxed text-amber-900">
        <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          The {isHeader ? 'header' : 'footer'} is on every page. Saving changes it on all of them at once, straight away, whether or not this page is
          published.
        </span>
      </p>

      <div role="tablist" aria-label={isHeader ? 'Site header' : 'Site footer'} className="flex border-b border-neutral-200">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`h-10 flex-1 border-b-2 text-xs font-semibold uppercase tracking-wide ${tab === t.key ? 'border-sky-600 text-sky-800' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}
          >
            {t.label}
            {t.key === 'links' && menus.dirty[key] && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-500 align-middle" aria-label="unsaved changes" />}
          </button>
        ))}
      </div>

      {tab === 'wording' ? (
        // both stay mounted, so switching between the header and footer keeps unsaved wording
        <>
          <div hidden={!isHeader}>
            <SiteWording page={parts.wording.header} onSaved={onSaved} />
          </div>
          <div hidden={isHeader}>
            <SiteWording page={parts.wording.footer} onSaved={onSaved} />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-4 p-4">
          <MenuNotice notice={menus.notice} onClose={() => menus.setNotice(null)} />
          <div className="flex flex-wrap items-center gap-2">
            <p className={`mr-auto text-xs ${menus.dirty[key] ? 'text-amber-700' : 'text-neutral-500'}`}>{status}</p>
            {versions.some((v) => v.key === key) && (
              <select
                aria-label="Earlier versions"
                value=""
                onChange={(e) => restore(e.target.value)}
                className="h-8 max-w-full rounded border border-neutral-300 bg-white px-2 text-xs text-neutral-800"
              >
                <option value="">Earlier versions…</option>
                {versions
                  .filter((v) => v.key === key)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {formatDateTime(v.at)}
                      {v.by ? ` · ${v.by}` : ''}
                    </option>
                  ))}
              </select>
            )}
          </div>

          {isHeader && <WidthNote menu={menus.header} hidden={hidden} names={names} />}
          {isHeader ? (
            <HeaderEditor menu={menus.header} onChange={menus.setHeader} names={names} hidden={hidden} fresh={fresh} />
          ) : (
            <FooterEditor menu={menus.footer} onChange={menus.setFooter} names={names} hidden={hidden} fresh={fresh} />
          )}

          <details className="border border-neutral-300 bg-white">
            <summary className="cursor-pointer px-3 py-2.5 font-semibold text-neutral-900">Add links</summary>
            <div className="border-t border-neutral-200 p-3">
              <AddLinks key={key} targets={targets} pages={pages} onAdd={add} />
            </div>
          </details>

          <div className="sticky bottom-0 -mx-4 -mb-4 flex items-center justify-end gap-2 border-t border-neutral-200 bg-white px-4 py-3">
            {menus.dirty[key] && (
              <button type="button" onClick={() => menus.discard(key)} className="h-9 rounded px-3 font-medium text-neutral-700 hover:bg-neutral-100">
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={save}
              disabled={!menus.dirty[key] || !!menus.saving}
              className="flex h-9 items-center gap-1.5 rounded bg-emerald-600 px-4 text-xs font-semibold uppercase tracking-wide text-white hover:bg-emerald-700 disabled:opacity-40"
            >
              {menus.saving === key && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {menus.saving === key ? 'Saving…' : isHeader ? 'Save menu' : 'Save links'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
