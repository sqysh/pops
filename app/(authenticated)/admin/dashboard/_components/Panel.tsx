'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { LinkBody } from '@/components/common/LinkBody'

export const Panel = ({
  title,
  href,
  linkLabel,
  children
}: {
  title: string
  href?: string
  linkLabel?: string
  children: React.ReactNode
}) => (
  <section className="border border-neutral-300 bg-white flex flex-col">
    <div className="flex items-center justify-between gap-3 px-3 h-9 border-b border-neutral-300">
      <h2 className="font-semibold text-neutral-900">{title}</h2>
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
    {children}
  </section>
)
