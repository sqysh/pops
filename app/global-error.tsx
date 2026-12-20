'use client'

import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/server-error'

export default function GlobalError({ reset }: { reset: () => void }) {
  // the wording is the code's, so this page works even when the database doesn't
  const { t } = pageCopy(null, pageContent)

  return (
    <html>
      <body style={{ background: '#000', color: '#fff', fontFamily: 'system-ui', padding: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '1rem' }}>{t('server_error_heading')}</h1>
        <p style={{ marginBottom: '2rem', opacity: 0.6 }}>{t('server_error_message')}</p>
        <button
          onClick={reset}
          style={{
            padding: '0.75rem 1.5rem',
            background: '#da0032',
            border: 'none',
            color: '#fff',
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '0.1em'
          }}
        >
          {t('server_error_button')}
        </button>
      </body>
    </html>
  )
}
