import { parseDocument, publishProblems } from '../lib/studio/document.ts'
import { MIGRATIONS } from './studio-migrate/index.js'

// Turns a page's stored wording into a Studio draft, so the page can be
// previewed in Studio before it is switched over. Reads what is stored (the
// constants files only fill gaps, exactly as the live pages do). Each page's
// migration is in studio-migrate/.
//
//   DATABASE_URL=postgresql://…localhost… npm run studio:migrate -- donate bubbles-bash          # dry run: print, write nothing
//   DATABASE_URL=… npm run studio:migrate -- donate --write                                      # save the draft
//
// --write refuses any database not on this machine unless --allow-remote is
// given, and refuses to replace a draft that already exists unless --force is.

const args = process.argv.slice(2)
const flags = new Set(args.filter((a) => a.startsWith('--')))
const slugs = args.filter((a) => !a.startsWith('--'))

/* ── Run ──────────────────────────────────────────────── */
if (!slugs.length || slugs.some((s) => !MIGRATIONS[s])) {
  console.error(`Usage: npm run studio:migrate -- <${Object.keys(MIGRATIONS).join('|')}>… [--write] [--force] [--allow-remote]`)
  process.exit(1)
}
if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL to the database to read (and, with --write, to write). This script never loads .env on its own.')
  process.exit(1)
}
const host = new URL(process.env.DATABASE_URL).hostname
const local = ['localhost', '127.0.0.1', '::1'].includes(host)
if (flags.has('--write') && !local && !flags.has('--allow-remote')) {
  console.error(`Refusing to write to ${host}: it isn't on this machine. Add --allow-remote only when you mean to.`)
  process.exit(1)
}

const { default: prisma } = await import('../prisma/client.ts')
console.log(`Database: ${host}${flags.has('--write') ? '' : ' (dry run: nothing is written)'}\n`)

let failed = false
for (const slug of slugs) {
  const row = await prisma.page.findUnique({ where: { slug } })
  if (!row) {
    console.error(`✗ ${slug}: no Page row; nothing to migrate`)
    failed = true
    continue
  }
  // a page may draw on another's wording (Home's Bubbles Bash band reads Bubbles Bash's)
  const contentOf = async (other) => (await prisma.page.findUnique({ where: { slug: other }, select: { content: true } }))?.content ?? []
  const { title, path, doc } = await MIGRATIONS[slug](row.content, row, contentOf)
  const parsed = parseDocument(doc)
  if (!parsed.ok) {
    console.error(`✗ ${slug}: the draft would not save:\n  ${parsed.issues.join('\n  ')}`)
    failed = true
    continue
  }
  const problems = publishProblems(parsed.doc)
  console.log(`${slug} → ${path}: ${parsed.doc.blocks.length} blocks (${parsed.doc.blocks.map((b) => b.type).join(', ')})`)
  for (const p of problems) console.log(`  ${p.severity === 'error' ? 'would block publishing' : 'note'}: ${p.message}`)
  if (flags.has('--json')) console.log(JSON.stringify(parsed.doc, null, 2))

  if (!flags.has('--write')) continue
  if (row.draft && !flags.has('--force')) {
    console.error(`  ✗ ${slug} already has a Studio draft; add --force to replace it`)
    failed = true
    continue
  }
  await prisma.$transaction([
    prisma.page.update({
      where: { slug },
      data: { path, title, draft: parsed.doc, draftRevision: { increment: 1 }, draftUpdatedAt: new Date(), draftUpdatedBy: 'studio-migrate' }
    }),
    prisma.pageVersion.create({ data: { pageId: row.id, document: parsed.doc, note: 'Migrated from page content', createdBy: 'studio-migrate' } })
  ])
  console.log(`  ✓ saved as the draft (the live page is unchanged)`)
}
await prisma.$disconnect()
process.exit(failed ? 1 : 0)
