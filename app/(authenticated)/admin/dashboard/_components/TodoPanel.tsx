'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { LinkBody } from '@/components/common/LinkBody'
import type { LucideIcon } from 'lucide-react'
import { Panel } from './Panel'

/** What needs attention: unanswered inquiries, new applications, concert problems. */
export function TodoPanel({ todo }: { todo: { Icon: LucideIcon; href: string; text: string }[] }) {
  return (
    <Panel
      title={todo.length > 0 ? `${todo.length} ${todo.length === 1 ? 'thing needs' : 'things need'} you` : 'Nothing needs you'}
    >
      {todo.length === 0 ? (
        <p className="flex items-center gap-2 px-3 py-3 text-emerald-800 bg-emerald-50">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          Inquiries are answered, applications are reviewed, and every concert on the website is bookable.
        </p>
      ) : (
        <ul role="list" className="flex flex-col">
          {todo.map(({ Icon, href, text }) => (
            <li key={text} className="border-b border-neutral-200 last:border-0">
              <Link
                href={href}
                className="flex items-center gap-2.5 px-3 h-9 hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset"
              >
                <LinkBody
                  label={<span className="text-neutral-900 truncate">{text}</span>}
                  icon={<Icon className="w-4 h-4 shrink-0 text-blaze-text" aria-hidden="true" />}
                  spinnerClass="w-4 h-4 shrink-0 text-blaze-text"
                />
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-neutral-400 ml-auto" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
