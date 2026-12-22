import type { BlockContent } from '@/lib/studio/define'
import type { documentBlock } from '@/lib/studio/blocks'
import { Backdrop } from '../decor/Backdrop'
import { RichText } from '../RichText'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof documentBlock>

const TEXT = 'font-lato text-white/60 text-sm 430:text-base leading-relaxed'
// each subheading opens a section, with the short red rule under it
const SECTION =
  "font-changa text-xl 430:text-2xl text-white mt-10 first:mt-0 mb-5 after:block after:content-[''] after:w-8 after:h-px after:bg-blaze after:mt-4"
// the site's red dots between hairlines
const LIST = `${TEXT} flex flex-col divide-y divide-white/10 [&>li]:relative [&>li]:py-3 [&>li]:pl-4.5 [&>li]:before:absolute [&>li]:before:content-[''] [&>li]:before:left-0 [&>li]:before:top-5 [&>li]:before:w-1.5 [&>li]:before:h-1.5 [&>li]:before:rounded-full [&>li]:before:bg-blaze`

/**
 * A long page of text, like the privacy policy: a centred title between red
 * rules, then the text in one column, each subheading opening a section. The
 * plain style is the accessibility statement's: a simple column of text.
 */
export function DocumentBlock({ block }: BlockProps) {
  const c = block.content as Content
  const headingId = `${block.id}-heading`
  if (block.variant.style === 'plain') return <PlainDocument block={block} />

  return (
    <section aria-labelledby={headingId} className="relative">
      <Backdrop image={block.decor.backdrop} opacity="opacity-10" />
      <div className="relative z-10 px-4 990:px-12 xl:px-4">
        <div className="max-w-[320px] 430:max-w-130 760:max-w-xl 990:max-w-200 1200:max-w-screen-1160 mx-auto">
          <header className="w-full text-center flex flex-col items-center pt-32 pb-20 border-b border-white/10">
            {c.eyebrow && <p className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text mb-4">{c.eyebrow}</p>}
            <div className="flex items-center gap-3 430:gap-4 justify-center mb-4">
              <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
              <h1 id={headingId} className="text-4xl 430:text-5xl sm:text-6xl font-changa text-white leading-none">
                {c.heading}
              </h1>
              <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
            </div>
            <div className="w-16 h-px bg-blaze mx-auto mt-2 mb-6" aria-hidden="true" />
            {c.intro && <p className="font-lato text-white/50 text-sm 430:text-base max-w-xl leading-relaxed">{c.intro}</p>}
          </header>

          {/* block flow, not flex, so a section's top margin and the paragraph spacing above it collapse into one gap */}
          <div className="py-20 pb-32 max-w-3xl space-y-4 [&_a]:text-sunburst [&_a]:transition-colors [&_a:hover]:text-white [&_strong]:text-white">
            <RichText doc={c.body} paragraph={TEXT} heading={SECTION} list={LIST} headingLevel={2} />
            {c.updated && <p className="font-lato text-white/50 text-sm border-t border-white/10 pt-6 mt-10">{c.updated}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

/** The accessibility statement's look: the title, the date it was last updated, then the text. Label lines ("Email: …") sit close together. */
function PlainDocument({ block }: { block: BlockProps['block'] }) {
  const c = block.content as Content
  const headingId = `${block.id}-heading`

  return (
    <div className="relative">
      <Backdrop image={block.decor.backdrop} opacity="opacity-10" />
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-32 text-white">
        <article aria-labelledby={headingId}>
          {c.eyebrow && <p className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text mb-2">{c.eyebrow}</p>}
          <h1 id={headingId} className="text-3xl font-changa mb-4">
            {c.heading}
          </h1>
          {c.updated && <p className="font-lato text-sm mb-10">{c.updated}</p>}
          {c.intro && <p className="font-lato mb-6">{c.intro}</p>}
          <div className="[&_a]:text-blaze-text">
            <RichText
              doc={c.body}
              paragraph="font-lato mb-6 last:mb-0 data-[label]:not-last:mb-1"
              heading="text-xl font-changa mt-10 mb-3"
              list="list-disc list-inside font-lato space-y-2 mb-6"
              headingLevel={2}
            />
          </div>
        </article>
      </div>
    </div>
  )
}
