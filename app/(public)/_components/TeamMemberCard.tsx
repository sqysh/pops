'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import type { TeamMember } from '@prisma/client'
import Link from 'next/link'
import Picture from '@/components/common/Picture'
import { LinkSpinner } from '@/components/common/LinkBody'

/** What a card shows of a team member: their name, position, and photo or video. */
export type CardMember = Pick<TeamMember, 'firstName' | 'lastName' | 'position' | 'imageUrl' | 'videoUrl'>

interface Props {
  teamMember: CardMember
  index: number
  href: string
}

export default function TeamMemberCard({ teamMember, index, href }: Props) {
  return (
    <motion.article
      initial={{ y: 12 }}
      whileInView={{ y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={enter(stagger(index))}
    >
      <Link
        href={href}
        className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <div className="relative aspect-4/5 overflow-hidden bg-white/5 mb-4">
          {teamMember.videoUrl ? (
            <video
              src={teamMember.videoUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : teamMember.imageUrl ? (
            <Picture
              // only the first row is near the top; marking every card held back the hero image
              priority={index < 4}
              fill
              src={teamMember.imageUrl}
              alt={`${teamMember.firstName} ${teamMember.lastName}`}
              sizes="(max-width: 430px) 100vw, (max-width: 760px) 50vw, (max-width: 990px) 33vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl font-changa text-white/40">
                {teamMember.firstName[0]}
                {teamMember.lastName[0]}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
          <LinkSpinner
            className="w-8 h-8 text-white"
            floatClass="absolute inset-0 flex items-center justify-center bg-black/50"
          />
        </div>

        <div className="text-center">
          <h2 className="font-changa text-xl 430:text-2xl text-white group-hover:text-blaze-text transition-colors mb-1">
            {teamMember.firstName} {teamMember.lastName}
          </h2>
          {teamMember.position && (
            <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-white/60">{teamMember.position}</p>
          )}
        </div>
      </Link>
    </motion.article>
  )
}
