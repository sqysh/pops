import type { BlockContent } from '@/lib/studio/define'
import type { rates } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'
import { Panel } from './panel'

type Content = BlockContent<typeof rates>
type Group = Content['groups'][number]

const COLUMNS = ['', '', '760:grid-cols-2', '760:grid-cols-3', '760:grid-cols-4'] as const
const GROUP_HEADING = 'font-changa text-white text-sm uppercase tracking-[0.15em] mb-4 pb-3 border-b border-white/10'

/**
 * Prices in columns, as the advertising rates are: each group a name over
 * rows of name, detail and price, a group either starting a column or going
 * under the one before, and a column of notes and footnotes at the end.
 */
export function Rates({ block }: BlockProps) {
  const c = block.content as Content
  const notes = c.notes.filter((n) => n.trim())
  const footnotes = c.footnotes.filter((n) => n.trim())

  const columns: Group[][] = []
  for (const group of c.groups) {
    if (group.column === 'below' && columns.length) columns.at(-1)!.push(group)
    else columns.push([group])
  }
  const hasNotes = !!c.notesHeading || notes.length > 0 || footnotes.length > 0
  const count = Math.min(columns.length + (hasNotes ? 1 : 0), 4)

  return (
    <Panel label={c.heading} labelId={`${block.id}-heading`} className="h-full">
      <div className={`grid grid-cols-1 ${COLUMNS[count]} gap-px bg-white/10`}>
        {columns.map((groups) => (
          <div key={groups[0].id} className="bg-black p-5">
            {groups.map((group, i) => (
              <div key={group.id}>
                <h3 className={`${GROUP_HEADING} ${i > 0 ? 'mt-8' : ''}`}>{group.title}</h3>
                <ul role="list" className="flex flex-col gap-3">
                  {group.rows.map((row, r) => (
                    <li key={r} className="flex items-start justify-between gap-4 py-2 border-b border-white/5 last:border-0">
                      <div className="min-w-0">
                        <p className="font-changa text-white text-sm">{row.label}</p>
                        {row.note && <p className="font-mono text-sm text-white/60 mt-0.5">{row.note}</p>}
                      </div>
                      <span className="font-changa text-blaze-text text-sm shrink-0">{row.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}

        {hasNotes && (
          <div className="bg-black p-5">
            {c.notesHeading && <h3 className={GROUP_HEADING}>{c.notesHeading}</h3>}
            {notes.length > 0 && (
              <ul role="list" className="flex flex-col gap-3 mb-6">
                {notes.map((note, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1 h-1 rounded-full bg-blaze shrink-0 mt-2" aria-hidden="true" />
                    <span className="font-lato text-white/80 text-sm leading-relaxed">{note}</span>
                  </li>
                ))}
              </ul>
            )}
            {footnotes.length > 0 && (
              <div className="border-t border-white/10 pt-4 flex flex-col gap-2">
                {footnotes.map((note, i) => (
                  <p key={i} className="font-lato text-white/50 text-sm leading-relaxed">
                    {note}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Panel>
  )
}
