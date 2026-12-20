import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { ContactClient } from '@/app/(public)/contact/ContactClient'
import { pageMetadata } from '@/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Contact Us',
  description:
    'Contact The Pops Orchestra: call the box office at 941-926-7677, email info@thepopsorchestra.org or send us a message.',
  path: '/contact'
})

export default async function ContactPage() {
  const studio = await getStudioDocument('contact')
  if (studio) return <StudioPage doc={studio.doc} slug="contact" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('contact')
  return <ContactClient data={data} />
}
