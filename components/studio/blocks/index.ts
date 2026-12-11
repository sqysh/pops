import type { ComponentType } from 'react'
import type { BlockProps } from '../types'
import { Contact } from './Contact'
import { EventDetails } from './EventDetails'
import { EventHero } from './EventHero'
import { Funds } from './Funds'
import { PageHeader } from './PageHeader'
import { SmallPrint } from './SmallPrint'
import { TextBlock } from './TextBlock'
import { Tickets } from './Tickets'
import { Tiers } from './Tiers'
import { TwoColumns } from './TwoColumns'

/**
 * How each block type is drawn. Block types without an entry are not drawn yet;
 * a preview says so, and the public page leaves them out.
 */
export const RENDERERS: Partial<Record<string, ComponentType<BlockProps>>> = {
  contact: Contact,
  eventDetails: EventDetails,
  eventHero: EventHero,
  funds: Funds,
  pageHeader: PageHeader,
  richText: TextBlock,
  smallPrint: SmallPrint,
  tickets: Tickets,
  tiers: Tiers,
  twoColumns: TwoColumns
}
