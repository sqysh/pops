'use client'

import Link, { useLinkStatus } from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { TeamMember } from '@prisma/client'
import Picture from '@/components/common/Picture'
import { LinkBody } from '@/components/common/LinkBody'
import { pageCopy } from '@/lib/page-content/copy'
import { TEAM_PAGES, type TeamRole } from './TeamMemberPages'
import { RichText } from '@/components/studio/RichText'
import { richListFromParts, richTextSchema } from '@/lib/studio/rich-text'

interface Props {
  member: TeamMember
  allMembers: TeamMember[]
  currentIndex: number
  role: TeamRole
  content?: unknown
}

/** A dot in the page dots: pulses while its page loads. */
function PageDot({ current }: { current: boolean }) {
  const { pending } = useLinkStatus()
  return (
    <span
      aria-hidden="true"
      className={`block w-1.5 h-1.5 transition-all ${
        pending ? 'bg-blaze animate-pulse scale-150' : current ? 'bg-blaze' : 'bg-white/10 group-hover:bg-white/20'
      }`}
    />
  )
}

export default function TeamMemberClient({ member, allMembers, currentIndex, role, content }: Props) {
  const { defs, prefix } = TEAM_PAGES[role]
  const { t } = pageCopy(content, defs)

  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < allMembers.length - 1

  const prevHref = hasPrev ? `/${role}/${allMembers[currentIndex - 1].id}` : null
  const nextHref = hasNext ? `/${role}/${allMembers[currentIndex + 1].id}` : null

  // written in Studio's People, or before it: a bulleted list, an item between each | mark
  const rich = richTextSchema.element.array().safeParse(member.bioContent)
  const bio = rich.success && rich.data.length ? rich.data : richListFromParts(member.bio?.split('|') ?? [])
  const fullName = `${member.firstName} ${member.lastName}`

  const media = member.videoUrl ? (
    <video src={member.videoUrl} autoPlay muted loop playsInline className="object-cover w-full h-full" />
  ) : member.imageUrl ? (
    <Picture
      src={member.imageUrl}
      priority
      className="object-cover w-full h-full"
      alt={member.imageAlt || fullName}
      width={600}
      height={800}
    />
  ) : (
    <div className="w-full h-full bg-white/5 flex items-center justify-center">
      <span className="text-5xl font-changa text-white/40">
        {member.firstName[0]}
        {member.lastName[0]}
      </span>
    </div>
  )

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3 max-w-6xl mx-auto">
          {prevHref ? (
            <Link
              href={prevHref}
              className="p-1.5 text-white/60 hover:text-blaze-text transition-colors"
              aria-label={t(`${prefix}_sr_previous`)}
            >
              <LinkBody icon={<ChevronLeft className="w-4 h-4" />} spinnerClass="w-4 h-4" label={null} />
            </Link>
          ) : (
            <button disabled className="p-1.5 text-white/10 cursor-not-allowed" aria-label={t(`${prefix}_sr_previous`)}>
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <div className="text-white/50 text-[11px] font-mono tracking-widest">
            {currentIndex + 1} / {allMembers.length}
          </div>

          {nextHref ? (
            <Link
              href={nextHref}
              className="p-1.5 text-white/60 hover:text-blaze-text transition-colors"
              aria-label={t(`${prefix}_sr_next`)}
            >
              <LinkBody icon={<ChevronRight className="w-4 h-4" />} spinnerClass="w-4 h-4" label={null} />
            </Link>
          ) : (
            <button disabled className="p-1.5 text-white/10 cursor-not-allowed" aria-label={t(`${prefix}_sr_next`)}>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <main id="main-content" className="pt-14 pb-20 px-4 max-w-5xl mx-auto min-h-screen flex flex-col justify-center">
        <div className="flex flex-col md:flex-row md:items-start md:gap-10 gap-6">
          {/* Media — short on mobile, fixed column on desktop */}
          <div className="md:w-56 md:shrink-0">
            <div className="relative overflow-hidden aspect-3/4 w-40 mx-auto md:w-full">{media}</div>
          </div>

          {/* Text */}
          <div className="flex-1 flex flex-col gap-4">
            <div className="space-y-1">
              <h1 className="font-changa text-3xl 430:text-4xl text-white leading-tight">{fullName}</h1>
              {member.position && (
                <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-blaze-text">{member.position}</p>
              )}
            </div>

            {/* Bio */}
            {bio.length > 0 ? (
              <div className="space-y-3 text-white/60 leading-relaxed font-lato text-sm 430:text-base">
                <RichText
                  doc={bio}
                  heading="font-changa text-lg text-white pt-2"
                  headingLevel={2}
                  // red dots, as the bios have always had
                  list="space-y-2.5 list-none [&>li]:relative [&>li]:pl-4.5 [&>li]:before:absolute [&>li]:before:left-0 [&>li]:before:top-[0.55em] [&>li]:before:size-1.5 [&>li]:before:rounded-full [&>li]:before:bg-blaze [&>li]:before:content-['']"
                />
              </div>
            ) : (
              <p className="text-white/50 text-sm font-mono">{t(`${prefix}_member_empty_bio`)}</p>
            )}

            {/* Back button */}
            <div className="pt-6 border-t border-white/5 mt-auto">
              <Link
                href={`/${role}`}
                className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.2em] uppercase text-white/60 hover:text-white transition-colors"
              >
                <LinkBody icon={null} iconAfter spinnerClass="w-3 h-3" label={t(`${prefix}_member_back_label`)} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer nav dots */}
      <nav className="fixed bottom-6 inset-x-0 flex justify-center" aria-label={t(`${prefix}_sr_pagination`)}>
        <ul className="flex items-center gap-1.5 bg-black/80 backdrop-blur-sm px-3 py-2 border border-white/5">
          {allMembers.map((m, i) => (
            <li key={m.id}>
              <Link
                href={`/${role}/${m.id}`}
                aria-label={t(`${prefix}_sr_go_to`, { name: `${m.firstName} ${m.lastName}` })}
                aria-current={i === currentIndex ? 'true' : undefined}
                className="group block p-0.5"
              >
                <PageDot current={i === currentIndex} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
