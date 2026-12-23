import Link from 'next/link'

const TABS = [
  { key: 'pages', label: 'Pages', href: '/admin/studio' },
  { key: 'posts', label: 'Posts', href: '/admin/studio/posts' },
  { key: 'people', label: 'People', href: '/admin/studio/people' }
] as const

/** Studio's lists, as WordPress has them: the site's pages, its news posts, and its people. */
export function StudioTabs({ active }: { active: (typeof TABS)[number]['key'] }) {
  return (
    <nav aria-label="Studio" className="flex w-fit gap-1">
      {TABS.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? 'page' : undefined}
          className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze ${
            t.key === active
              ? 'bg-neutral-900 text-neutral-50'
              : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-300'
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
