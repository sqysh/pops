import { ArrowRightIcon } from 'lucide-react'

const BUTTON =
  'group inline-flex items-center gap-2 font-changa text-sm uppercase tracking-widest px-6 py-3 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-black'

interface Props {
  id: string
  heading: string
  paragraphs: string[]
  buttons: { label: string; href: string }[]
  /** Read after a button that opens another site in a new tab. */
  newTab?: string
}

/** A note in a hairline box, its heading after a short red rule, with a button or two: the concerts page's "Enjoy The Pops Your Way!". */
export function CalloutBox({ id, heading, paragraphs, buttons, newTab = '(opens in a new tab)' }: Props) {
  return (
    <section aria-labelledby={id} className="max-w-5xl mx-auto px-4 760:px-6 pb-12 760:pb-16">
      <div className="flex flex-col gap-4 border border-white/10 bg-white/2 px-6 760:px-10 py-8 760:py-10">
        <div className="flex items-center gap-3">
          <div className="w-5 h-px bg-blaze shrink-0" aria-hidden="true" />
          <h2 id={id} className="font-changa text-2xl 760:text-3xl text-white leading-tight">
            {heading}
          </h2>
        </div>
        {paragraphs.map((paragraph, i) => (
          <p key={i} className="font-lato text-white/80 text-sm 430:text-base leading-relaxed max-w-3xl">
            {paragraph}
          </p>
        ))}
        {buttons.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-3">
            {buttons.map((button, i) => {
              const external = /^https?:\/\//i.test(button.href)
              return (
                <a
                  key={i}
                  href={button.href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`${BUTTON} ${
                    i === 0
                      ? 'bg-blaze hover:bg-blazehover text-white focus-visible:ring-white'
                      : 'border border-white/15 hover:border-blaze/40 hover:bg-blaze/5 text-white focus-visible:ring-blaze'
                  }`}
                >
                  {button.label}
                  <ArrowRightIcon
                    className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                  {external && <span className="sr-only"> {newTab}</span>}
                </a>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
