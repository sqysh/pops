import { pageCopy } from '../../lib/page-content/copy.ts'
import { emptyDocument } from '../../lib/studio/document.ts'
import { block, link } from './helpers.js'

/* ── News: the list page; each article's own page stays as it is ── */
export async function news(content) {
  const { pageContent } = await import('../../lib/constants/page-content/news.ts')
  const { t } = pageCopy(content, pageContent)

  return {
    title: 'News',
    path: '/news',
    doc: {
      ...emptyDocument('pops'),
      seo: { title: 'News', description: 'The latest news and announcements from The Pops Orchestra of Bradenton and Sarasota.', image: null },
      blocks: [
        // the articles come from the News page in the admin, as they do now
        block('news', { layout: 'grid' }, {
          count: 'all',
          back: link(t('news_list_back_label'), '/'),
          eyebrow: t('news_list_eyebrow'),
          heading: t('news_list_heading'),
          readMore: t('news_list_read_more'),
          empty: t('news_list_empty')
        })
      ]
    }
  }
}
