import type { SqyshPalette } from '@/components/common/SqyshMascot'

/** Sqysh in the Pops red (globals.css: blaze-text, blazehover), for the Studio tour and /sqysh. */
export const POPS_SQYSH: SqyshPalette = { light: '#ff2952', deep: '#b8002a', glow: '#ff2952' }

/** Where links to Sqysh go; every one carries the same tags, so visits from this site show up together. */
export const sqyshSite = (campaign: string) =>
  `https://www.sqysh.com/?utm_source=thepopsorchestra&utm_medium=referral&utm_campaign=${campaign}`

/** Where the site's notes for its developer go: new admins, custom requests. */
export const SQYSH_EMAIL = 'greg@sqysh.com'
