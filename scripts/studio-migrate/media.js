import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block, item } from './helpers.js'

/* ── Media ────────────────────────────────────────────── */

// the videos were written into the media page's code (MediaVideoPlayer); Studio makes them editable
const VIDEOS = [
  'https://www.youtube.com/watch?v=gMBsk45zwIo',
  'https://www.youtube.com/watch?v=7tteFL2NGGY',
  'https://www.youtube.com/watch?v=TlDpUi3od-Y',
  'https://www.youtube.com/watch?v=_5xGgSCmj3E',
  'https://www.youtube.com/watch?v=rFuGHK8bD4o',
  'https://www.youtube.com/watch?v=wbwQ0kPztQM',
  'https://www.youtube.com/watch?v=f74W9Wjx78E',
  'https://www.youtube.com/watch?v=i_p1ECqHyF0',
  'https://www.youtube.com/watch?v=o21h7On0yUE'
]

export async function media(content) {
  const { pageContent } = await import('../../lib/constants/page-content/media.ts')
  const { t } = pageCopy(content, pageContent)

  return {
    title: 'Media',
    path: '/media',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'Media', description: 'Watch and listen to The Pops Orchestra of Bradenton and Sarasota.', image: null },
      blocks: [
        block('pageHeader', { background: 'plain' }, {
          crumb: t('media_hero_breadcrumb'),
          eyebrow: t('media_hero_overline'),
          heading: t('media_hero_heading'),
          description: t('media_hero_description')
        }),
        // the photos come from the Gallery page in the admin, as they do now
        block('photoGrid', { layout: 'four', source: 'live' }, { heading: t('media_gallery_heading') }),
        block('video', { layout: 'gallery' }, { videos: VIDEOS.map((url, i) => item({ url, title: t(`media_video_${i + 1}_title`) })) })
      ]
    }
  }
}
