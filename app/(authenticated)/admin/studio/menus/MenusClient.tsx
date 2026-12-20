'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import type { SavedMenu } from '@/lib/actions/menus/getSiteMenus'
import { addFooterLink, addHeaderLink, blankLink } from '@/lib/studio/menu-operations'
import {
  footerMenuSchema,
  headerMenuSchema,
  linkLabel,
  MENU_LIMITS,
  type FooterMenu,
  type HeaderMenu,
  type MenuKey
} from '@/lib/studio/menus'
import { formatDateTime } from '@/lib/utils/date.utils'
import { AddLinks } from './_components/AddLinks'
import { FooterEditor } from './_components/FooterEditor'
import { HeaderEditor } from './_components/HeaderEditor'
import { PAGES_LIST } from './_components/LinkBar'
import { MenuNotice, WidthNote } from './_components/MenuNotes'
import { useMenus } from './_components/useMenus'
import { SqyshTour } from '@/components/studio/tour/SqyshTour'
import { MENUS_TOUR } from '@/components/studio/tour/steps'

/** A page that can go in a menu. */
export interface MenuPage {
  name: string
  path: string
}

export interface MenuVersionRow {
  id: string
  key: MenuKey
  items: unknown
  by: string | null
  at: string
}

interface Props {
  header: HeaderMenu
  footer: FooterMenu
  saved: { header: SavedMenu | null; footer: SavedMenu | null }
  /** Why each hidden link's page isn't live, by address. */
  hidden: Record<string, string>
  /** The names links left unnamed take, by address. */
  names: Record<string, string>
  pages: MenuPage[]
  versions: MenuVersionRow[]
}

const TABS: { key: MenuKey; label: string }[] = [
  { key: 'header', label: 'Header menu' },
  { key: 'footer', label: 'Footer links' }
]

/** Studio's Menus screen, like WordPress's Appearance → Menus: the header menu (the phone menu too) and the footer's link columns. */
export function MenusClient({ header, footer, saved, hidden, names, pages, versions: initialVersions }: Props) {
  const menus = useMenus({ header, footer, saved })
  const [tab, setTab] = useState<MenuKey>('header')
  const [fresh, setFresh] = useState<string | null>(null)
  const [versions, setVersions] = useState(initialVersions)

  const isHeader = tab === 'header'
  const dropdowns = menus.header.filter((i) => i.children.length > 0 || !i.href)
  const targets = isHeader
    ? [
        { value: 'top', label: 'The top row' },
        ...dropdowns.map((i) => ({ value: i.id, label: `The “${linkLabel(i, names) || 'unnamed'}” dropdown` }))
      ]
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
        return menus.setNotice({
          tone: 'error',
          text: `There’s room for ${Math.max(room, 0)} more there. Remove some links first, or add them somewhere else.`
        })
      menus.setHeader(made.reduce((m, link) => addHeaderLink(m, link, parent), menus.header))
    } else {
      const room = MENU_LIMITS.columnLinks - (menus.footer.find((c) => c.id === target)?.links.length ?? 0)
      if (made.length > room)
        return menus.setNotice({
          tone: 'error',
          text: `A footer column holds ${MENU_LIMITS.columnLinks} links. Remove some first, or add them to another column.`
        })
      menus.setFooter(made.reduce((m, link) => addFooterLink(m, link, target), menus.footer))
    }
    setFresh(made.at(-1)!.id)
  }

  const save = async () => {
    const done = await menus.save(tab)
    if (done) setVersions((v) => [{ id: `saved-${done.at}`, key: tab, items: done.items, by: done.by, at: done.at }, ...v])
  }

  const restore = (id: string) => {
    const version = versions.find((v) => v.id === id)
    if (!version) return
    const parsed = (isHeader ? headerMenuSchema : footerMenuSchema).safeParse(version.items)
    if (!parsed.success) return menus.setNotice({ tone: 'error', text: 'That version couldn’t be opened.' })
    if (isHeader) menus.setHeader(parsed.data as HeaderMenu)
    else menus.setFooter(parsed.data as FooterMenu)
    menus.setNotice({
      tone: 'ok',
      text: `Showing the version from ${formatDateTime(version.at)}. Save to put it back on the site, or discard the changes.`
    })
  }

  const savedInfo = menus.saved[tab]
  const status = menus.dirty[tab]
    ? 'Unsaved changes'
    : savedInfo
      ? `Saved ${formatDateTime(savedInfo.at)}${savedInfo.by ? ` by ${savedInfo.by}` : ''}`
      : 'As the site has always drawn it. Save it here once to start editing it.'

  return (
    // the site's dark colour scheme would draw this light screen's checkboxes and lists dark
    <div className="flex h-full min-h-125 flex-col bg-neutral-200 text-sm scheme-light">
      <datalist id={PAGES_LIST}>
        {pages.map((p) => (
          <option key={p.path} value={p.path}>
            {p.name}
          </option>
        ))}
      </datalist>

      <div className="flex shrink-0 flex-wrap items-center gap-4 border-b border-neutral-300 bg-white px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900">Menus</h1>
          <p className="mt-0.5 text-neutral-600">
            The links in the site’s header and footer. Saving puts them on the site straight away.
          </p>
        </div>
        <div role="tablist" aria-label="Menu" className="ml-auto flex rounded border border-neutral-300 bg-neutral-100 p-0.5">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`h-8 rounded px-3 font-medium ${tab === t.key ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}`}
            >
              {t.label}
              {menus.dirty[t.key] && (
                <span
                  className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-500 align-middle"
                  aria-label="unsaved changes"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <MenuNotice notice={menus.notice} onClose={() => menus.setNotice(null)} />
      <SqyshTour tour="menus" steps={MENUS_TOUR} />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="grid max-w-6xl items-start gap-6 px-6 py-6 990:grid-cols-[18rem_1fr]">
          <aside aria-label="Add links" className="border border-neutral-300 bg-white p-4">
            <h2 className="mb-4 font-semibold text-neutral-900">Add links</h2>
            <AddLinks key={tab} targets={targets} pages={pages} onAdd={add} />
          </aside>

          <section aria-label={isHeader ? 'Header menu' : 'Footer links'} className="border border-neutral-300 bg-white">
            <div className="flex flex-wrap items-center gap-3 border-b border-neutral-200 px-4 py-3">
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-neutral-900">{isHeader ? 'Header menu' : 'Footer links'}</h2>
                <p className={`text-xs ${menus.dirty[tab] ? 'text-amber-700' : 'text-neutral-500'}`}>{status}</p>
              </div>
              {versions.some((v) => v.key === tab) && (
                <select
                  aria-label="Earlier versions"
                  value=""
                  onChange={(e) => restore(e.target.value)}
                  className="h-9 rounded border border-neutral-300 bg-white px-2 text-sm text-neutral-800"
                >
                  <option value="">Earlier versions…</option>
                  {versions
                    .filter((v) => v.key === tab)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {formatDateTime(v.at)}
                        {v.by ? ` · ${v.by}` : ''}
                      </option>
                    ))}
                </select>
              )}
              {menus.dirty[tab] && (
                <button
                  type="button"
                  onClick={() => menus.discard(tab)}
                  className="h-9 rounded px-3 font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  Discard changes
                </button>
              )}
              <button
                type="button"
                onClick={save}
                disabled={!menus.dirty[tab] || !!menus.saving}
                className="flex h-9 items-center gap-1.5 rounded bg-emerald-600 px-4 text-xs font-semibold uppercase tracking-wide text-white hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600"
              >
                {menus.saving === tab && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {menus.saving === tab ? 'Saving…' : 'Save menu'}
              </button>
            </div>

            <div className="grid gap-4 p-4">
              {isHeader && <WidthNote menu={menus.header} hidden={hidden} names={names} />}
              {isHeader ? (
                <HeaderEditor menu={menus.header} onChange={menus.setHeader} names={names} hidden={hidden} fresh={fresh} />
              ) : (
                <FooterEditor menu={menus.footer} onChange={menus.setFooter} names={names} hidden={hidden} fresh={fresh} />
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
