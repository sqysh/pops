'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import { enter, stagger } from '@/app/lib/constants/motion'
import { LayoutDashboard, Menu, Pause, Play } from 'lucide-react'
import { SiteSetting } from '@prisma/client'
import { getNavigationLinks, NavigationLinksProps } from '@/app/utils/navigation.utils'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/navigation'
import { useHeaderAtTop } from '@/app/lib/hooks/useHeaderAtTop'
import LogoSVG from './LogoSVG'
import { useAppStore } from '@/stores/useAppStore'
import { LinkBody, LinkSpinner } from '@/components/common/LinkBody'
import { useMotionPaused } from '@/app/lib/hooks/useMotionPaused'

const NAV_LINK =
  'relative group font-changa text-sm uppercase tracking-[0.2em] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-sm'

const FLANK = 'absolute left-0 right-0 top-1/2 h-px bg-white transition-transform duration-300 ease-in-out'

const slug = (text: string) => text.toLowerCase().replace(/\s+/g, '-')

interface HeaderNavLinkProps {
  link: NavigationLinksProps
  openTextKey: string
  setOpenTextKey: (textKey: string) => void
  navContent?: unknown
}

export function HeaderNavLink({ link, openTextKey, setOpenTextKey, navContent }: HeaderNavLinkProps) {
  const { t } = pageCopy(navContent, pageContent)
  const hasDropdown = !!link.links?.length
  const isOpen = hasDropdown && openTextKey === link.textKey
  const dropdownId = `dropdown-${slug(link.textKey)}`

  const close = () => setOpenTextKey('')
  const open = () => setOpenTextKey(link.textKey)

  return (
    <div
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={open}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
      className="relative flex items-center h-full pb-4 -mb-4"
    >
      <Link
        href={link.linkKey ?? ''}
        aria-current={link.active ? 'page' : undefined}
        aria-expanded={hasDropdown ? isOpen : undefined}
        aria-controls={hasDropdown && isOpen ? dropdownId : undefined}
        className={`${NAV_LINK} ${hasDropdown ? 'cursor-default' : 'cursor-pointer'} ${
          link.isBubblesBash
            ? 'text-[#d4af37] hover:text-[#f4d03f]'
            : link.active
              ? 'text-white'
              : 'text-white/80 hover:text-white'
        }`}
      >
        <span
          aria-hidden="true"
          className={`${FLANK} -mt-3.5 origin-left ${link.active ? 'scale-x-60' : 'scale-x-0'} group-hover:scale-x-60`}
        />
        <span
          aria-hidden="true"
          className={`${FLANK} mt-3.5 origin-right ${link.active ? 'scale-x-60' : 'scale-x-0'} group-hover:scale-x-60`}
        />
        {link.textKey}
        <LinkSpinner className="w-3.5 h-3.5 text-white/80" floatClass="absolute -right-5 top-1/2 -translate-y-1/2" />
      </Link>

      {isOpen && (
        <div
          id={dropdownId}
          className="absolute top-full left-1/2 -translate-x-1/2 z-50 bg-black border border-white/10 border-t-2 border-t-blaze flex flex-col min-w-40 w-fit"
        >
          {link.links?.map((sublink) => (
            <Link
              key={sublink.linkKey}
              href={sublink.linkKey}
              // stay open while the page loads so the spinner shows; the menu closes when the new page arrives
              onClick={sublink.active || sublink.isExternal ? close : undefined}
              target={sublink.isExternal ? '_blank' : undefined}
              rel={sublink.isExternal ? 'noopener noreferrer' : undefined}
              aria-label={sublink.isExternal ? t('nav_external_link_label', { label: sublink.textKey }) : undefined}
              aria-current={sublink.active ? 'page' : undefined}
              className={`${
                sublink.active ? 'text-blaze-text' : 'text-white/70 hover:text-white'
              } relative font-changa text-sm uppercase tracking-[0.2em] px-6 py-4 border-b border-white/10 last:border-b-0 hover:bg-white/5 transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset`}
            >
              {sublink.textKey}
              <LinkSpinner className="w-3.5 h-3.5 text-white/80" floatClass="absolute right-2 top-1/2 -translate-y-1/2" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

interface HeaderProps {
  campApplicationsSetting?: SiteSetting['value']
  concertsPageLive?: SiteSetting['value']
  bubblesBashTitle?: string | null
  navContent?: unknown
}

export function Header({ campApplicationsSetting, concertsPageLive, bubblesBashTitle, navContent = [] }: HeaderProps) {
  const path = usePathname()
  const navLinks = getNavigationLinks(path, concertsPageLive, campApplicationsSetting, navContent, bubblesBashTitle)
  const [openTextKey, setOpenTextKey] = useState('')
  // a menu left open while its page loaded closes once the new page arrives
  const [shownPath, setShownPath] = useState(path)
  if (shownPath !== path) {
    setShownPath(path)
    setOpenTextKey('')
  }
  const { headerRef } = useHeaderAtTop()
  const open = useAppStore((s) => s.openNavigationDrawer)
  const { t } = pageCopy(navContent, pageContent)
  const { paused, toggle } = useMotionPaused()
  const { data: session } = useSession()
  const isStaff = ['ADMIN', 'CONDUCTOR', 'SUPER_USER'].includes(session?.user?.role ?? '')

  return (
    <nav ref={headerRef} aria-label={t('nav_header_label')} className="relative z-50 px-3 430:px-4 990:px-8 1200:px-12">
      <div className="w-full flex items-center justify-between h-14 430:h-16 sm:h-20 gap-2">
        <motion.div initial={{ y: 10 }} animate={{ y: 0 }} transition={enter()} className="shrink-0">
          <Link
            href="/"
            aria-label={t('nav_header_logo_label')}
            className="inline-block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <LogoSVG className="w-10 430:w-12 sm:w-16" />
          </Link>
        </motion.div>

        {/* the full menu needs about 1260px (1310px with the staff Dashboard icon); narrower windows use the drawer */}
        <div className="hidden 1315:flex items-center gap-x-5 h-full">
          {navLinks.map((link, i) => (
            <motion.div
              key={link.textKey}
              initial={{ y: -8 }}
              animate={{ y: 0 }}
              transition={enter(stagger(i, 0.03))}
            >
              <HeaderNavLink link={link} openTextKey={openTextKey} setOpenTextKey={setOpenTextKey} navContent={navContent} />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={enter(0.1)}
          className="flex items-center gap-1.5 430:gap-2 shrink-0"
        >
          {/* Staff only. Sign-in is only known once the page is running, so on wide screens the slot is
              kept for everyone: otherwise the menu links in the middle would slide over when it appears.
              Narrower screens have nothing beside this group, so nothing moves there. */}
          <div className={`${isStaff ? 'flex' : 'hidden 1315:flex'} w-11 h-11 items-center justify-center`}>
            {isStaff && (
              <Link
                href="/admin/dashboard"
                aria-label="Staff dashboard"
                title="Staff dashboard"
                className="w-11 h-11 flex items-center justify-center text-white/70 hover:text-blaze-text transition-colors duration-300 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
              >
                {/* the dashboard takes a moment to load, so the icon turns into a spinner meanwhile */}
                <LinkBody
                  icon={<LayoutDashboard className="w-5 h-5" aria-hidden="true" />}
                  label={null}
                  spinnerClass="w-5 h-5"
                />
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={toggle}
            aria-label={paused ? t('nav_motion_play') : t('nav_motion_pause')}
            title={paused ? t('nav_motion_play') : t('nav_motion_pause')}
            className="w-11 h-11 flex items-center justify-center text-white/70 hover:text-blaze-text transition-colors duration-300 rounded-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            {paused ? <Play className="w-5 h-5" aria-hidden="true" /> : <Pause className="w-5 h-5" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => open()}
            aria-label={t('nav_header_menu_button_label')}
            className="w-11 h-11 flex items-center justify-center text-white/70 hover:text-blaze-text 1315:hidden transition-colors duration-300 rounded-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <Link
            href="/donate"
            aria-label={t('nav_header_donate_label')}
            className="hidden 430:inline-flex items-center bg-blaze hover:bg-blaze/80 text-white font-changa uppercase tracking-widest transition-colors duration-300 cursor-pointer text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            {t('nav_header_donate_button')}
          </Link>
        </motion.div>
      </div>
    </nav>
  )
}
