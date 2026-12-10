import TeamMemberClient from '@/app/(public)/_components/TeamMemberClient'
import { getPage } from '@/app/lib/actions/page/getPage'
import prisma from '@/prisma/client'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { pageMetadata, summarize } from '@/app/lib/config/seo'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const member = await prisma.teamMember.findFirst({ where: { id, role: 'BOARD_MEMBER', isPublished: true } }).catch(() => null)
  if (!member) return {}

  const name = `${member.firstName} ${member.lastName}`
  return pageMetadata({
    title: `${name}, ${member.position}`,
    description: summarize(member.bio || `${name}, ${member.position} at The Pops Orchestra of Bradenton and Sarasota.`),
    path: `/board-members/${id}`,
    image: member.imageUrl || undefined
  })
}

export default async function BoardMemberPage({ params }: Props) {
  const { id } = await params
  const [member, allMembers, page] = await Promise.all([
    prisma.teamMember.findFirst({ where: { id, role: 'BOARD_MEMBER', isPublished: true } }).catch(() => null),
    prisma.teamMember.findMany({ orderBy: { displayOrder: 'asc' }, where: { role: 'BOARD_MEMBER', isPublished: true } }).catch(() => []),
    getPage('board-members')
  ])

  if (!member) notFound()

  const currentIndex = allMembers.findIndex((m) => m.id === member.id)

  return (
    <TeamMemberClient
      member={member}
      allMembers={allMembers}
      currentIndex={currentIndex}
      role="board-members"
      content={page?.content}
    />
  )
}
