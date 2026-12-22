'use client'

import type { ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/sundays-at-neel'
import { SERIES_BUTTON, SeriesHeading } from './SeriesGrid'

/** A ticket package, as typed into Studio's Packages block. */
export interface Package {
  id: string
  name: string
  tagline: string
  description: string
  pricingTiers: { label: string; price: string }[]
  publicUrl: string
}

interface Props {
  packages: Package[]
  headingId: string
  heading: string
  intro: string
  /** The Sundays@Neel page's wording, for the button's screen-reader label; Studio's Packages block leaves it out. */
  content?: unknown
  button?: string
  /** The line under the packages, saying how to get help. */
  help?: ReactNode
}

/** Ticket packages, as the Sundays@Neel page shows them: a card each, with its prices and a buy button. */
export function PackageList({ packages, headingId, heading, intro, content, button, help }: Props) {
  const { t } = pageCopy(content, pageContent)

  return (
    <>
      {heading && (
        <SeriesHeading id={headingId} className="mb-4">
          {heading}
        </SeriesHeading>
      )}
      {intro && (
        <p className="font-lato text-base text-white/70 leading-relaxed max-w-xl mb-8 760:mb-10 whitespace-pre-line">{intro}</p>
      )}

      <ul
        role="list"
        aria-labelledby={heading ? headingId : undefined}
        className="grid grid-cols-1 760:grid-cols-2 gap-5 760:gap-6"
      >
        {packages.map((sub) => (
          <li key={sub.id} className="flex flex-col gap-5 border border-white/10 bg-white/3 p-6 760:p-8">
            <div className="flex flex-col gap-1.5">
              <h3 className="font-changa font-black text-xl 760:text-2xl text-white leading-tight">{sub.name}</h3>
              {sub.tagline && <p className="font-lato text-sm text-blaze-text leading-relaxed">{sub.tagline}</p>}
              {sub.description && <p className="font-lato text-sm text-white/60 leading-relaxed whitespace-pre-line">{sub.description}</p>}
            </div>

            {sub.pricingTiers.length > 0 && (
              <dl className="flex flex-col divide-y divide-white/10 border-y border-white/10">
                {sub.pricingTiers.map((tier) => (
                  <div key={tier.label} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="font-lato text-sm text-white/60">{tier.label}</dt>
                    <dd className="font-changa font-black text-lg 760:text-xl text-white tabular-nums">{tier.price}</dd>
                  </div>
                ))}
              </dl>
            )}

            <a
              href={sub.publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('sundays_sr_package_button', { name: sub.name })}
              className={SERIES_BUTTON}
            >
              {button ?? t('sundays_package_button')}
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>

      {help && <p className="font-lato text-base text-white/70 leading-relaxed mt-8 760:mt-10 max-w-xl">{help}</p>}
    </>
  )
}
