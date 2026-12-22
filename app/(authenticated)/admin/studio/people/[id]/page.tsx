import { notFound } from 'next/navigation'
import prisma from '@/prisma/client'
import { requireWriterPage } from '@/lib/auth/guards'
import { canUseStudio } from '@/lib/constants/studio-access'
import { canTouchTeamMember } from '@/lib/auth/permissions'
import { richListFromParts, richTextSchema } from '@/lib/studio/rich-text'
import { GROUPS, type Group } from '../groups'
import { PersonEditorClient, type PersonDraft } from './PersonEditorClient'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ group?: string }> }

/** Studio's editor for one person, or a new one at /admin/studio/people/new (?group= picks their group). */
export default async function StudioPersonPage({ params, searchParams }: Props) {
  const gate = await requireWriterPage()
  const { id } = await params
  const { group } = await searchParams

  let person: PersonDraft
  if (id === 'new') {
    const role = (GROUPS.find((g) => g.key === group)?.key ?? 'MUSICIAN') as Group
    person = {
      firstName: '',
      lastName: '',
      position: '',
      role,
      bio: [],
      image: { src: '', alt: '' },
      video: { src: '', poster: '' },
      isPublished: true
    }
  } else {
    const row = await prisma.teamMember.findUnique({ where: { id } }).catch(() => null)
    if (!row) notFound()
    // bios written before Studio are a bulleted list, an item between each | mark, as the profile page drew them
    const rich = richTextSchema.element.array().safeParse(row.bioContent)
    person = {
      firstName: row.firstName,
      lastName: row.lastName,
      position: row.position,
      role: row.role as Group,
      bio: rich.success && rich.data.length ? rich.data : richListFromParts(row.bio.split('|')),
      image: { src: row.imageUrl, alt: row.imageAlt },
      video: { src: row.videoUrl ?? '', poster: '' },
      isPublished: row.isPublished
    }
  }

  const locked = id !== 'new' && canTouchTeamMember(gate.role, id).allowed === false
  return <PersonEditorClient id={id === 'new' ? null : id} initial={person} canDelete={canUseStudio(gate.role)} locked={locked} />
}
