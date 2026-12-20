// A message needs words from two of these groups to count. Words patrons use
// about tickets and accounts (transfer, confirm, claim, credits, VIP, premium,
// urgent, partnership...) are left out, so a ticket question never qualifies.
const SPAM_CATEGORIES = [
  {
    name: 'financial_promise',
    patterns: [
      /earnings/i,
      /cashback/i,
      /rebate/i,
      /voucher/i,
      /incentive/i
    ]
  },
  {
    name: 'fake_urgency',
    patterns: [
      /limited time/i,
      /act (fast|now)/i,
      /before.*gone/i
    ]
  },
  {
    name: 'elite_access',
    patterns: [
      /platinum/i,
      /elite/i,
      /insider/i,
      /dormant/i,
      /vault/i
    ]
  },
  {
    name: 'action_required',
    patterns: [
      /initiate/i,
      /submit.*details/i,
      /unlock/i
    ]
  },
  {
    name: 'solicitation',
    patterns: [
      /franchise/i,
      /\bSEO\b/i,
      /marketing services/i,
      /business opportunity/i,
      /ahead of competitors/i,
      /place your company/i,
      /see it live within/i,
      /rank (higher|better|faster)/i,
      /dominate search/i,
      /boost your (rankings|visibility|traffic)/i,
      /business development/i,
      /sales rep/i
    ]
  },
  {
    name: 'technical_impersonation',
    patterns: [
      /system alert/i,
      /automated system/i,
      /digital profile/i,
      /contact record/i,
      /identity confirmation/i,
      /account flagged/i
    ]
  },
  {
    name: 'offshore_financial',
    patterns: [/offshore/i, /crypto/i, /affiliate earnings/i, /income channel/i, /access credentials/i]
  },
  {
    name: 'local_solicitation',
    patterns: [
      /i work in (sarasota|bradenton|your area|the area)/i,
      /local (companies|businesses|clients)/i,
      /complimentary (bid|quote|cleaning|consultation)/i,
      /business development/i
    ]
  }
]

const HIGH_CONFIDENCE_PATTERNS = [
  /offshore/i,
  /confidential transfer/i,
  /identity confirmation/i,
  /submit.*details immediately/i,
  /asset vault/i,
  /dormant.*asset/i,
  /reply stop to unsubscribe/i,
  /reply stop/i,
  /to unsubscribe/i,
  /per keyword/i,
  /starting from (usd|\\$)/i,
  /affordable (seo|marketing|plans)/i,
  /improve (your )?(online visibility|search rankings)/i,
  /respond with stop/i,
  /to opt.?out/i,
  /complimentary (cleaning|quote|bid|consultation|assessment|estimate)/i,
  /cleaning bid/i,
  /business development rep/i,

  // sales pitches that reached the inbox in 2026; patrons write about tickets,
  // seats and concerts, not "your business" or search results
  /\byour business\b/i,
  /\bbusinesses like yours\b/i,
  /\bhelp(s|ing)? (local )?businesses\b/i,
  /\bnew customers\b/i,
  /\bsearch results\b/i,
  /\bkeywords?\b/i,
  /\bsomeone search(es|ed)\b/i,
  /\b(get|be|are) seen (first|online)\b/i,
  /\bappear first\b/i,
  /\badvertising platform\b/i,
  /\badd your listing\b/i,
  /\bselling your business\b/i,
  /\bredesign\w* (your |their )?websites?\b/i,
  /\bwho (looks after|manages|runs|writes) (the|your) blog\b/i,
  /\bguest post/i,
  /\bbacklinks?\b/i,
  /\bwiki(pedia)?\b/i,
  /\bfreelance (writer|writing)\b/i,
  /\bde-?identified\b/i,
  /\bAI research\b/i,
  /\blicens(e|ing)\b.{0,60}\bdata\b/i,
  /\btransparency certificate/i,
  /\binternational conference\b/i,
  /\bplace your company\b/i,
  /\bahead of (your )?competitors\b/i,
  /\breaching out on behalf of\b.{0,60}\b(planner|advisor|consultant|agency|firm|company)\b/i
]

// one long run of random letters, e.g. "URPWuilYaMVqOicAPMlGsGcR", is a bot filling the form
const GIBBERISH = /^[A-Za-z]{12,}$/

export function detectSpam(text: string): boolean {
  if (GIBBERISH.test(text.trim())) return true

  // Instant flag on high confidence
  if (HIGH_CONFIDENCE_PATTERNS.some((p) => p.test(text))) return true

  // Flag if 2+ categories match
  const categoryHits = SPAM_CATEGORIES.filter(({ patterns }) => patterns.some((p) => p.test(text)))
  return categoryHits.length >= 2
}
