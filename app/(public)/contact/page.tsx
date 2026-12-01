import { getPage } from '@/app/lib/actions/page/getPage'
import { ContactClient } from '@/app/(public)/contact/ContactClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Contact Us',
  description:
    'Contact The Pops Orchestra: call the box office at 941-926-7677, email info@thepopsorchestra.org or send us a message.',
  path: '/contact'
})

export default async function ContactPage() {
  const data = await getPage('contact')
  return <ContactClient data={data} />
}
