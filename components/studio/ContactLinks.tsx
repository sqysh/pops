import { Fragment } from 'react'
import { contactHref } from '@/lib/studio/links'

// an email address, or a US phone number (letters allowed, as in 941-926-POPS, with the digits after it)
const CONTACT = /([^\s@()]+@[^\s@]+\.[a-z]{2,})|((?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?[\dA-Z]{4}(?:\s*\(\d{4}\))?)/gi

/** Text with its email addresses and phone numbers turned into links, each only when it's usable. */
export function ContactLinks({ text, className }: { text: string; className: string }) {
  const parts = text.split(CONTACT)
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null
        const kind = i % 3 === 1 ? 'email' : i % 3 === 2 ? 'phone' : null
        const href = kind && contactHref(kind, part)
        return href ? (
          <a key={i} href={href} className={className}>
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      })}
    </>
  )
}
