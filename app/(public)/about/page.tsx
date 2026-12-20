import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'About Us',
  description:
    "Learn about The Pops Orchestra of Bradenton and Sarasota: our story, our musicians and our mission to bring live orchestral music to Florida's Cultural Coast.",
  path: '/about'
})

export default function AboutPage() {
  return <StudioRoute slug="about" />
}
