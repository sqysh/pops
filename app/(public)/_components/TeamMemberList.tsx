'use client'

import TeamMemberCard, { type CardMember } from './TeamMemberCard'

interface Props {
  members: (CardMember & { id: string })[]
  /** The folder the profile pages are in: "staff", "musicians" or "board-members". */
  folder: string
  /** What a screen reader calls the list, like "Staff members". */
  label: string
  labelledBy?: string
}

/** The team's grid of portraits, each linking to its profile page: the staff, musicians and board members pages, and Studio's People block. */
export default function TeamMemberList({ members, folder, label, labelledBy }: Props) {
  return (
    <section aria-labelledby={labelledBy} className="px-4 430:px-6 768:px-8 relative">
      <div className="max-w-7xl mx-auto py-12 768:py-16">
        <ul role="list" aria-label={label} className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 990:grid-cols-5 gap-4 430:gap-5 768:gap-6">
          {members.map((member, index) => (
            <li key={member.id}>
              <TeamMemberCard teamMember={member} index={index} href={`/${folder}/${member.id}`} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
