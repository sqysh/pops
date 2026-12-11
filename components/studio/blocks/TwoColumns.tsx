import type { BlockContent } from '@/lib/studio/define'
import type { twoColumns } from '@/lib/studio/blocks'
import { RichText } from '../RichText'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof twoColumns>

const BODY = 'font-lato text-white/70 text-base 760:text-lg leading-relaxed'
// bulleted lists read like the paragraphs around them, with the site's red bullets
const LIST = `${BODY} list-disc pl-6 space-y-1 marker:text-blaze`

function Eyebrow({ text, accent }: { text: string; accent?: boolean }) {
  if (!text) return null
  return (
    <div className="flex items-center gap-3">
      <div className="w-5 h-px bg-blaze shrink-0" aria-hidden="true" />
      <span className={`font-changa text-sm uppercase tracking-[0.3em] ${accent ? 'text-blaze-text' : 'text-white/60'}`}>{text}</span>
    </div>
  )
}

/** Two short texts side by side: a main message, and a second one with contact links under it. */
export function TwoColumns({ block }: BlockProps) {
  const c = block.content as Content
  const links = c.rightLinks.filter((l) => l.link.label && l.link.href)

  return (
    <section className="relative max-w-5xl mx-auto px-4 760:px-6 py-16 760:py-24 overflow-hidden">
      <div className="relative max-w-5xl mx-auto flex flex-col 760:flex-row gap-12 760:gap-20 items-start">
        <div className="flex-1 flex flex-col gap-5">
          <Eyebrow text={c.leftEyebrow} />
          <RichText doc={c.leftBody} paragraph={BODY} list={LIST} />
        </div>

        {block.variant.divider !== 'hide' && <div className="hidden 760:block w-px self-stretch bg-white/10 shrink-0" aria-hidden="true" />}

        <div className="flex-1 flex flex-col gap-5">
          <Eyebrow text={c.rightEyebrow} accent />
          <RichText doc={c.rightBody} paragraph={BODY} list={LIST} />
          {(links.length > 0 || c.rightSignature) && (
            <div className="flex flex-col gap-2 pt-1">
              {links.map(({ id, link }, i) => (
                <a
                  key={id}
                  href={link.href}
                  className={`font-changa text-sm uppercase tracking-widest transition-colors ${i === 0 ? 'text-blaze-text hover:text-white' : 'text-white hover:text-white'}`}
                >
                  {link.label}
                </a>
              ))}
              {c.rightSignature && <span className="font-lato text-sm text-white/70 italic pt-1">{c.rightSignature}</span>}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
