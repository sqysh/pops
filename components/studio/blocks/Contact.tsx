import { Phone } from 'lucide-react'
import { publicUrlProblem } from '@/lib/page-content/url'
import type { BlockContent } from '@/lib/studio/define'
import type { contact } from '@/lib/studio/blocks'
import { contactHref } from '@/lib/studio/links'
import { NEW_TAB } from '../gala'
import type { BlockProps } from '../types'
import { ContactCard } from './ContactCard'
import { FooterLine } from '@/app/(public)/_components/FooterLine'
import { ContactUsBlock, type ContactMethod } from '@/app/(public)/(home)/_components/ContactUsBlock'

type Content = BlockContent<typeof contact>

const GOLD_LINK =
  'text-gold hover:text-yellow-300 underline-offset-4 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black'

/** Contact details. Each one becomes a link only when it is usable, and hides when it is blank. */
export function Contact({ block, doc }: BlockProps) {
  const c = block.content as Content
  if (block.variant.layout === 'bar') return <QuestionsBar c={c} />
  if (block.variant.layout === 'columns') return <ContactCard block={block} doc={doc} />
  if (block.variant.layout === 'line') return <ContactLine c={c} />
  if (block.variant.layout === 'cards') return <ContactCards id={`${block.id}-heading`} c={c} />

  const website = contactHref('website', c.website)
  const phone = contactHref('phone', c.phone)
  const websiteOk = website && !publicUrlProblem(website)

  return (
    <>
      <p className="mt-20 text-center font-changa text-2xl text-gold">{c.closing}</p>

      {(c.website || c.phone) && (
        <section aria-label="Contact" className="mt-16 text-center">
          <p className="flex flex-col sm:flex-row items-center justify-center gap-x-4 gap-y-2 text-lg font-semibold">
            {c.website &&
              (websiteOk ? (
                <a href={website} target="_blank" rel="noopener noreferrer" className={GOLD_LINK}>
                  {c.website}
                  <span className="sr-only"> {NEW_TAB}</span>
                </a>
              ) : (
                <span className="text-gold">{c.website}</span>
              ))}
            {c.website && c.phone && (
              <span aria-hidden="true" className="hidden sm:inline text-gold/60">
                |
              </span>
            )}
            {c.phone &&
              (phone ? (
                <a href={phone} className={GOLD_LINK}>
                  {c.phone}
                </a>
              ) : (
                <span className="text-gold">{c.phone}</span>
              ))}
          </p>
        </section>
      )}
    </>
  )
}

/** The home page's "Have A Question?!": a card each for email, phone and address over a photo, then a button. */
function ContactCards({ id, c }: { id: string; c: Content }) {
  const card = (kind: ContactMethod['kind'], value: string, title: string, description: string): ContactMethod[] => {
    const href = contactHref(kind === 'address' ? 'address' : kind, value)
    // an address breaks after its street, as on the home page: "502 3rd Ave W" over "Bradenton, FL 34205"
    const detail = kind === 'address' ? value.replace(/,\s*/, '\n') : value
    return value && href ? [{ kind, title, description, detail, href }] : []
  }
  return (
    <ContactUsBlock
      text={{
        id,
        eyebrow: c.label,
        heading: c.closing,
        subheading: c.body,
        methods: [
          ...card('email', c.email, c.emailTitle, c.emailText),
          ...card('phone', c.phone, c.phoneTitle, c.phoneText),
          ...card('address', c.address, c.addressTitle, c.addressText)
        ],
        button: c.button.label && c.button.href ? c.button : null,
        image: c.image.src
      }}
    />
  )
}

/** The thin line at the foot of the concerts page: the closing line as a small label, then its links, phone and email. */
function ContactLine({ c }: { c: Content }) {
  const phone = contactHref('phone', c.phone)
  const email = contactHref('email', c.email)
  const links = [
    ...c.links.map((l) => l.link).filter((l) => l.label && l.href),
    ...(phone ? [{ label: c.phone, href: phone }] : []),
    ...(email ? [{ label: c.email, href: email }] : [])
  ]
  return <FooterLine label={c.closing} links={links} />
}

/** The slim "Questions?" bar with a call button, from the Donate page. */
function QuestionsBar({ c }: { c: Content }) {
  const phone = contactHref('phone', c.phone)
  return (
    <section className="border-t border-border-dark bg-surface-dark/30 px-6 py-10 760:py-12">
      <div className="max-w-5xl mx-auto px-6 flex flex-col 760:flex-row 760:items-center 760:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-mono uppercase tracking-[0.2em] text-primary-dark">{c.closing}</span>
          {c.body && <p className="font-lato text-text-dark/90 text-sm">{c.body}</p>}
        </div>
        {c.phone && (
          <div className="flex flex-col 480:flex-row gap-3">
            <a
              href={phone ?? undefined}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-border-dark text-sm font-mono uppercase tracking-widest text-muted-dark hover:text-text-dark hover:border-muted-dark/40 transition-colors"
            >
              <Phone className="w-3 h-3" />
              {c.phone}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
