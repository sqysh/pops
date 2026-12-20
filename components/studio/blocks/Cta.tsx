import { ExternalLink } from 'lucide-react'
import { CalloutBox } from '@/app/(public)/_components/CalloutBox'
import { BubblesBashPromo } from '@/app/(public)/(home)/_components/BubblesBashPromo'
import { KeepUpToDateBlock } from '@/app/(public)/(home)/_components/KeepUpToDateBlock'
import { linksToHiddenPage } from './hidden'
import type { BlockContent } from '@/lib/studio/define'
import type { cta } from '@/lib/studio/blocks'
import { isExternal, type BlockProps } from '../types'
import { Panel } from './panel'

type Content = BlockContent<typeof cta>

const BUTTON = 'inline-flex items-center justify-center gap-2 px-7 py-3.5 font-changa text-sm uppercase tracking-[0.2em] transition-colors focus-visible:outline-none focus-visible:ring-2'

/** One clear ask in a panel, as the advertising page's "Reserve your space": the reason beside its buttons. */
export function Cta({ block, live }: BlockProps) {
  const c = block.content as Content
  const secondary = c.secondary.label && c.secondary.href

  // the home page's gold band for Bubbles Bash, gone while the page it points to isn't live
  if (block.variant.style === 'band') {
    if (linksToHiddenPage(c.primary.href, live)) return null
    return (
      <BubblesBashPromo
        text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, title: c.heading, date: c.note, description: c.body, button: c.primary }}
      />
    )
  }

  // the home page's "Keep up to date": the reason beside the button, over a photo
  if (block.variant.style === 'photo')
    return (
      <KeepUpToDateBlock
        text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, heading: c.heading, subheading: c.body, button: c.primary, note: c.note, image: c.image.src }}
      />
    )

  // the concerts page's "Enjoy The Pops Your Way!": paragraphs in a hairline box, then the buttons
  if (block.variant.style === 'box')
    return (
      <CalloutBox
        id={`${block.id}-heading`}
        heading={c.heading}
        paragraphs={c.body.split('\n').map((p) => p.trim()).filter(Boolean)}
        buttons={[c.primary, ...(secondary ? [c.secondary] : [])].filter((b) => b.label && b.href)}
      />
    )

  return (
    <Panel label={c.heading} labelId={`${block.id}-heading`} labelGap="mb-6" className="h-full">
      <div className="flex flex-col 990:flex-row 990:items-center 990:justify-between gap-6">
        {c.body && <p className="font-lato text-white/80 text-base leading-relaxed max-w-xl">{c.body}</p>}
        <div className="flex flex-col 430:flex-row 430:items-center gap-3 shrink-0">
          <ButtonLink
            href={c.primary.href}
            className={`${BUTTON} bg-blaze hover:bg-blazehover text-white focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black`}
          >
            {c.primary.label}
          </ButtonLink>
          {secondary && (
            <ButtonLink href={c.secondary.href} className={`${BUTTON} border border-white/15 hover:border-blaze/40 hover:bg-blaze/5 text-white focus-visible:ring-blaze`}>
              {c.secondary.label}
            </ButtonLink>
          )}
        </div>
      </div>
    </Panel>
  )
}

/** Another site opens in a new tab, marked with the outward arrow. */
function ButtonLink({ href, className, children }: { href: string; className: string; children: string }) {
  if (!isExternal(href))
    return (
      <a href={href} className={className}>
        {children}
      </a>
    )
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
