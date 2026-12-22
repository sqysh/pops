import prisma from '@/prisma/client'
import { requireWriterPage } from '@/lib/auth/guards'
import { canUseStudio } from '@/lib/constants/studio-access'
import { PeopleClient, type PersonRow } from './PeopleClient'

/** Studio's People screen: the board, musicians and staff, each group in the order the website shows them. */
export default async function StudioPeoplePage() {
  const gate = await requireWriterPage()

  const people =
    (await prisma.teamMember
      .findMany({
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
        select: { id: true, firstName: true, lastName: true, position: true, role: true, imageUrl: true, isPublished: true }
      })
      .catch(() => null)) ?? []

  const rows: PersonRow[] = people.map((p) => ({
    id: p.id,
    name: `${p.firstName} ${p.lastName}`.trim(),
    position: p.position,
    role: p.role as PersonRow['role'],
    photo: p.imageUrl,
    shown: p.isPublished
  }))

  return <PeopleClient people={rows} studio={canUseStudio(gate.role)} />
}
