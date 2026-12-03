'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/app/lib/constants/motion'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'
import { GOLD_BUTTON, GOLD_TEXT } from './gold'
import { ticketUrlFrom } from './links'

/** Ticket prices, valet note and the Get Tickets button. */
export function BashTickets({ content }: { content: unknown }) {
  const { t } = pageCopy(content, pageContent)

  const ticketUrl = ticketUrlFrom(t)

  const prices = [
    { key: 'single', label: t('bash_single_label'), price: t('bash_single_price'), note: '' },
    { key: 'table', label: t('bash_table_label'), price: t('bash_table_price'), note: t('bash_table_note') }
  ]

  return (
    <motion.section
      id="tickets"
      aria-labelledby="tickets-heading"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={REVEAL_VIEWPORT}
      transition={enter()}
      className="mt-32 relative scroll-mt-28"
    >
      {/* Background bubbles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-10 left-[8%] w-20 h-20 rounded-full opacity-30 bg-[radial-gradient(circle_at_30%_30%,rgba(255,215,0,0.4),rgba(135,206,250,0.3))] shadow-[0_0_30px_rgba(255,215,0,0.3)] [--dx:10px] [--dy:-15px] [--dur:9s] animate-bash-float motion-reduce:animate-none" />
        <div className="absolute bottom-20 right-[10%] w-24 h-24 rounded-full opacity-25 bg-[radial-gradient(circle_at_30%_30%,rgba(186,85,211,0.4),rgba(255,182,193,0.3))] shadow-[0_0_35px_rgba(186,85,211,0.3)] [--dx:-15px] [--dy:20px] [--dur:11s] animate-bash-float motion-reduce:animate-none" />
      </div>

      <div className="text-center mb-16 relative">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter()}
        >
          <h2 id="tickets-heading" className={`text-4xl md:text-5xl font-bold mb-6 font-changa ${GOLD_TEXT}`}>
            {t('bash_tickets_heading')}
          </h2>
          <div
            aria-hidden="true"
            className="w-24 h-1 mx-auto mb-10 bg-[linear-gradient(to_right,#d4af37,#f4d03f,#d4af37)] shadow-[0_0_10px_rgba(212,175,55,0.5)]"
          />

          <ul className="max-w-2xl mx-auto grid gap-6 sm:grid-cols-2 mb-8">
            {prices.map((tier) => (
              <li key={tier.key} className=" border border-gold/40 bg-white/5 px-6 py-8 shadow-[0_0_25px_rgba(212,175,55,0.15)]">
                <p className="text-gray-300 italic text-lg mb-2">{tier.label}</p>
                <p className="text-4xl font-bold text-white">{tier.price}</p>
                {tier.note && <p className="mt-3 text-sm text-gray-400 leading-relaxed">{tier.note}</p>}
              </li>
            ))}
          </ul>

          <p className="text-gold font-semibold mb-8">{t('bash_valet')}</p>

          {ticketUrl && (
            <a href={ticketUrl} target="_blank" rel="noopener noreferrer" className={`${GOLD_BUTTON} px-8 py-4`}>
              {t('bash_ticket_button')}
              <span className="sr-only"> {t('bash_sr_new_tab')}</span>
            </a>
          )}
        </motion.div>
      </div>
    </motion.section>
  )
}
