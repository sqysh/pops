import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Contact Us',
  description:
    'Contact The Pops Orchestra: call the box office at 941-926-7677, email info@thepopsorchestra.org or send us a message.',
  path: '/contact'
})

export default function ContactPage() {
  return <StudioRoute slug="contact" />
}
