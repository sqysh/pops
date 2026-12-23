'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { LinkBody } from '@/components/common/LinkBody'

export const Panel = ({
  title,
  href,
  linkLabel,
  badge,
  action,
  id,
  children
}: {
  title: string
  href?: string
  linkLabel?: string
  /** A word beside the title, like New, for something to notice. */
  badge?: string
  /** A control beside the link, like Refresh. */
  action?: React.ReactNode
  id?: string
  children: React.ReactNode
}) => (
  <section id={id} className="border border-neutral-300 bg-white flex flex-col">
    <div className="flex items-center justify-between gap-3 px-3 h-9 border-b border-neutral-300">
      <h2 className="flex items-center gap-2 font-semibold text-neutral-900">
        {title}
        {badge && <span className="rounded-full bg-blaze px-2 py-px text-[10px] font-bold uppercase tracking-wider text-white">{badge}</span>}
      </h2>
      {(action || href) && (
        <div className="flex items-center gap-4">
          {action}
          {href && (
            <Link
              href={href}
              className="flex items-center gap-1 text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
            >
              <LinkBody
                label={linkLabel ?? 'View all'}
                icon={<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
                spinnerClass="w-3.5 h-3.5"
                iconAfter
              />
            </Link>
          )}
        </div>
      )}
    </div>
    {children}
  </section>
)
