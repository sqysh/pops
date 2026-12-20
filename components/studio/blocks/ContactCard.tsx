import { Mail } from 'lucide-react'
import type { BlockContent } from '@/lib/studio/define'
import type { contact } from '@/lib/studio/blocks'
import { contactHref } from '@/lib/studio/links'
import type { BlockProps } from '../types'
import { Panel } from './panel'

type Content = BlockContent<typeof contact>

const LINK = 'font-lato text-sm text-white hover:text-blaze-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm w-fit'

/** A person to contact in a panel, as on the sponsorship page: who they are and how to reach them, beside a line and a button. */
export function ContactCard({ block }: BlockProps) {
  const c = block.content as Content
  // each detail becomes a link only when it is usable
  const details = [
    { text: c.email, href: contactHref('email', c.email) },
    { text: c.phone, href: contactHref('phone', c.phone) },
    { text: c.phone2, href: contactHref('phone', c.phone2) }
  ].filter((d) => d.text)

  return (
    <Panel label={c.closing} labelId={`${block.id}-heading`} className="h-full">
      <div className="grid grid-cols-1 760:grid-cols-2 gap-px bg-white/10">
        <div className="bg-black p-5 430:p-6">
          {c.label && <p className="font-lato text-white/50 text-sm mb-4 uppercase tracking-widest font-mono">{c.label}</p>}
          {c.name && <p className="font-changa text-xl text-white mb-0.5">{c.name}</p>}
          {c.role && <p className="font-mono text-sm text-blaze-text uppercase tracking-[0.15em] mb-5">{c.role}</p>}
          <address className="not-italic flex flex-col gap-3">
            {details.map((d, i) =>
              d.href ? (
                <a key={i} href={d.href} className={LINK}>
                  {d.text}
                </a>
              ) : (
                <span key={i} className="font-lato text-sm text-white">
                  {d.text}
                </span>
              )
            )}
            {c.address && <p className="font-lato text-sm text-white/70">{c.address}</p>}
          </address>
        </div>

        <div className="bg-black p-5 430:p-6 flex flex-col justify-center gap-4">
          {c.body && <p className="font-lato text-white/80 text-sm leading-relaxed">{c.body}</p>}
          {c.button.label && c.button.href && (
            <a
              href={c.button.href}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blaze hover:bg-blazehover text-white font-changa uppercase tracking-widest text-sm transition-colors w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {c.button.label}
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </Panel>
  )
}
