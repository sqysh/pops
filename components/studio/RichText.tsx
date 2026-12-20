import { Fragment } from 'react'
import type { RichText as RichDoc, TextRun } from '@/lib/studio/rich-text'

interface RichTextProps {
  doc: RichDoc
  /** Classes for each paragraph. Headings and lists take the theme's defaults unless given. */
  paragraph?: string
  heading?: string
  list?: string
}

const isExternal = (href: string) => /^https?:\/\//i.test(href)

function Runs({ runs }: { runs: TextRun[] }) {
  return (
    <>
      {runs.map((r, i) => {
        let node: React.ReactNode = r.text
        if (r.italic) node = <em>{node}</em>
        if (r.bold) node = <strong>{node}</strong>
        if (r.href)
          node = (
            <a href={r.href} className="underline underline-offset-2" {...(isExternal(r.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {node}
            </a>
          )
        return <Fragment key={i}>{node}</Fragment>
      })}
    </>
  )
}

/** Draws stored rich text. It is data, so nothing in it can become markup on the page. */
export function RichText({ doc, paragraph, heading = 'font-changa text-xl font-bold text-white', list = 'list-disc pl-6 space-y-1' }: RichTextProps) {
  return (
    <>
      {doc.map((b, i) =>
        b.type === 'p' ? (
          // data-label marks a paragraph that opens with a bold label ("Email:"), so a theme can set such lines close together
          <p key={i} className={paragraph} data-label={b.runs[0]?.bold ? '' : undefined}>
            <Runs runs={b.runs} />
          </p>
        ) : b.type === 'h3' ? (
          <h3 key={i} className={heading}>
            <Runs runs={b.runs} />
          </h3>
        ) : (
          <ul key={i} className={list}>
            {b.items.map((runs, j) => (
              <li key={j}>
                <Runs runs={runs} />
              </li>
            ))}
          </ul>
        )
      )}
    </>
  )
}
