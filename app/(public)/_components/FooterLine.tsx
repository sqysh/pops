import Link from 'next/link'

const LINK = 'font-changa text-[10px] uppercase tracking-widest text-white/60 hover:text-white transition-colors'

/** A thin line at the foot of a page, as on the concerts page: a label after a short red rule, then a few small links. */
export function FooterLine({ label, links }: { label: string; links: { label: string; href: string }[] }) {
  return (
    <footer className="border-t border-white/10 px-6 760:px-12 990:px-16 py-5">
      <div className="max-w-5xl mx-auto px-4 760:px-6 flex flex-col 480:flex-row items-start 480:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-4 h-px bg-blaze shrink-0" aria-hidden="true" />
          <span className="font-changa text-[10px] uppercase tracking-[0.25em] text-white/60">{label}</span>
        </div>
        <div className="flex items-center gap-5">
          {links.map((link, i) =>
            link.href.startsWith('/') ? (
              <Link key={i} href={link.href} className={LINK}>
                {link.label}
              </Link>
            ) : (
              <a key={i} href={link.href} className={LINK}>
                {link.label}
              </a>
            )
          )}
        </div>
      </div>
    </footer>
  )
}
